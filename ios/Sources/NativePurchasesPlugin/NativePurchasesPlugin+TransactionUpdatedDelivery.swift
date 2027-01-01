import Capacitor
import StoreKit

struct PendingTransactionUpdate {
    let payload: [String: Any]
    /// Finishes the transaction. Runs only after the payload was handed to a registered JS listener and only when
    /// `autoFinishTransactions` is true at that moment; otherwise the payload is emitted with `needsFinish: true`.
    /// nil when nothing can be finished.
    let finish: (@MainActor () async -> Void)?
}

extension NativePurchasesPlugin {
    static let transactionUpdatedEventName = "transactionUpdated"

    @objc public override func addListener(_ call: CAPPluginCall) {
        let eventName = call.getString("eventName") ?? ""
        listenerStateLock.withLock {
            super.addListener(call)
        }
        guard eventName == Self.transactionUpdatedEventName else { return }
        Task { @MainActor in
            flushPendingTransactionUpdates()
        }
    }

    /// Capacitor executes listener removal on its background bridge queue. Taking the same lock as the flush means a
    /// removal lands either before the listener check (the update stays parked and unfinished) or after the payload
    /// reached the listener, never between the check and the notification.
    @objc public override func removeListener(_ call: CAPPluginCall) {
        listenerStateLock.withLock {
            super.removeListener(call)
        }
    }

    @objc public override func removeAllListeners(_ call: CAPPluginCall) {
        listenerStateLock.withLock {
            super.removeAllListeners(call)
        }
    }

    /// Queues the update and delivers it when a listener exists. A parked update for the same transaction is replaced.
    /// The retain decision and the listener check both run on the main actor, so an update is either handed to a
    /// registered listener or kept in `pendingTransactionUpdates` (never in Capacitor's own retained bucket while no
    /// listener is attached). `addListener` hops back to the main actor to flush after the listener is registered.
    @MainActor
    func deliverTransactionUpdated(payload: [String: Any], finish: (@MainActor () async -> Void)? = nil) {
        // Coalesce by transaction ID so a listener-free session keeps at most one (the newest) payload per transaction.
        if let transactionId = payload["transactionId"] as? String {
            pendingTransactionUpdates.removeAll { ($0.payload["transactionId"] as? String) == transactionId }
        }
        var finish = finish
        if let transactionId = payload["transactionId"] as? String,
           listenerStateLock.withLock({ externallyFinishedTransactionIds.contains(transactionId) }) {
            finish = nil
        }
        pendingTransactionUpdates.append(PendingTransactionUpdate(payload: payload, finish: finish))
        flushPendingTransactionUpdates()
    }

    /// Emits every queued update in order, then finishes exactly the transactions that were emitted while
    /// `autoFinishTransactions` is true (read under the same lock `configure()` writes it with).
    /// Updates stay queued (and their transactions unfinished, so StoreKit can redeliver them) while no listener exists.
    @MainActor
    func flushPendingTransactionUpdates() {
        let finishers: [@MainActor () async -> Void] = listenerStateLock.withLock {
            guard hasListeners(Self.transactionUpdatedEventName), !pendingTransactionUpdates.isEmpty else { return [] }
            let batch = pendingTransactionUpdates
            pendingTransactionUpdates = []
            let autoFinish = autoFinishTransactions
            var finishers: [@MainActor () async -> Void] = []
            for update in batch {
                var payload = update.payload
                if let finish = update.finish {
                    if autoFinish {
                        finishers.append(finish)
                    } else {
                        payload["needsFinish"] = true
                    }
                }
                notifyListeners(Self.transactionUpdatedEventName, data: payload, retainUntilConsumed: true)
            }
            return finishers
        }
        guard !finishers.isEmpty else { return }
        Task { @MainActor in
            for finish in finishers {
                await finish()
            }
        }
    }

    /// Called after the app (or the purchase flow) finished a transaction outside the transactionUpdated path.
    /// A parked update for it, or one delivered later (for example still being built when the app finished it),
    /// is kept for replay but without a finisher, so it is neither finished again nor reported with `needsFinish: true`.
    @MainActor
    func markParkedTransactionUpdateFinished(transactionId: String) {
        listenerStateLock.withLock {
            externallyFinishedTransactionIds.insert(transactionId)
            pendingTransactionUpdates = pendingTransactionUpdates.map { update in
                guard update.finish != nil, (update.payload["transactionId"] as? String) == transactionId else { return update }
                return PendingTransactionUpdate(payload: update.payload, finish: nil)
            }
        }
    }

    @MainActor
    func transactionFinisher(for transaction: Transaction) -> @MainActor () async -> Void {
        { [weak self] in
            await self?.finishStoreKitTransactionAfterTransactionUpdatedDelivery(transaction)
        }
    }

    func finishStoreKitTransactionAfterTransactionUpdatedDelivery(_ transaction: Transaction) async {
        await transaction.finish()
        try? await Task.sleep(nanoseconds: 500_000_000)
    }
}
