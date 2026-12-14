import Capacitor
import StoreKit

extension NativePurchasesPlugin {
    static let transactionUpdatedEventName = "transactionUpdated"

    @objc public override func addListener(_ call: CAPPluginCall) {
        let eventName = call.getString("eventName") ?? ""
        let firstTransactionUpdatedListener =
            eventName == Self.transactionUpdatedEventName && !hasListeners(Self.transactionUpdatedEventName)
        super.addListener(call)
        if firstTransactionUpdatedListener {
            Task { @MainActor in
                finishPendingAutoFinishTransactionsAfterDelivery()
            }
        }
    }

    @MainActor
    func deliverTransactionUpdated(payload: [String: Any]) {
        notifyListeners(Self.transactionUpdatedEventName, data: payload, retainUntilConsumed: true)
    }

    @MainActor
    func scheduleAutoFinishForTransactionUpdated(
        transaction: Transaction,
        shouldFinish: Bool,
        hadListenersBeforeDelivery: Bool
    ) {
        guard shouldFinish else { return }
        if hadListenersBeforeDelivery {
            Task {
                await finishStoreKitTransactionAfterTransactionUpdatedDelivery(transaction)
                await MainActor.run {
                    pendingAutoFinishTransactions.removeValue(forKey: transaction.id)
                }
            }
            return
        }
        pendingAutoFinishTransactions[transaction.id] = transaction
    }

    @MainActor
    func finishPendingAutoFinishTransactionsAfterDelivery() {
        let pending = pendingAutoFinishTransactions
        pendingAutoFinishTransactions = [:]
        guard !pending.isEmpty else { return }
        Task {
            for transaction in pending.values {
                await finishStoreKitTransactionAfterTransactionUpdatedDelivery(transaction)
            }
        }
    }

    func finishStoreKitTransactionAfterTransactionUpdatedDelivery(_ transaction: Transaction) async {
        await transaction.finish()
        try? await Task.sleep(nanoseconds: 500_000_000)
    }
}