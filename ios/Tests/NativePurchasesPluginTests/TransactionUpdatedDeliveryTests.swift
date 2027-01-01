import Capacitor
import XCTest
@testable import NativePurchasesPlugin

@MainActor
final class TransactionUpdatedDeliveryTests: XCTestCase {
    private final class CallRecorder {
        private(set) var received: [[String: Any]] = []

        func record(_ data: [String: Any]) {
            received.append(data)
        }
    }

    private final class FinishRecorder {
        private(set) var finished: [String] = []

        func record(_ name: String) {
            finished.append(name)
        }
    }

    private func makeListenerCall() throws -> (CAPPluginCall, CallRecorder) {
        let recorder = CallRecorder()
        let call = try XCTUnwrap(CAPPluginCall(
            callbackId: UUID().uuidString,
            methodName: "addListener",
            options: [:],
            success: { result, _ in
                recorder.record(result?.data ?? [:])
            },
            error: { _ in }
        ))
        return (call, recorder)
    }

    private func finisher(
        _ name: String,
        recorder: FinishRecorder,
        fulfilling expectation: XCTestExpectation? = nil
    ) -> @MainActor () async -> Void {
        {
            recorder.record(name)
            expectation?.fulfill()
        }
    }

    func testDeliverTransactionUpdated_parksUpdateAndKeepsTransactionUnfinishedWithoutListener() async throws {
        let plugin = NativePurchasesPlugin()
        let finishes = FinishRecorder()
        plugin.deliverTransactionUpdated(payload: ["productIdentifier": "parked"], finish: finisher("parked", recorder: finishes))
        await Task.yield()

        XCTAssertFalse(plugin.hasListeners(NativePurchasesPlugin.transactionUpdatedEventName))
        XCTAssertEqual(plugin.pendingTransactionUpdates.count, 1)
        XCTAssertTrue(finishes.finished.isEmpty)
    }

    func testDeliverTransactionUpdated_coalescesParkedUpdatesForTheSameTransaction() async throws {
        let plugin = NativePurchasesPlugin()
        let finishes = FinishRecorder()
        let finished = expectation(description: "finished once")
        plugin.deliverTransactionUpdated(
            payload: ["transactionId": "42", "revision": 1],
            finish: finisher("stale", recorder: finishes)
        )
        plugin.deliverTransactionUpdated(payload: ["transactionId": "7"])
        plugin.deliverTransactionUpdated(
            payload: ["transactionId": "42", "revision": 2],
            finish: finisher("latest", recorder: finishes, fulfilling: finished)
        )
        XCTAssertEqual(plugin.pendingTransactionUpdates.count, 2)

        let (call, recorder) = try makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)
        plugin.flushPendingTransactionUpdates()

        XCTAssertEqual(recorder.received.count, 2)
        XCTAssertEqual(recorder.received[0]["transactionId"] as? String, "7")
        XCTAssertEqual(recorder.received[1]["revision"] as? Int, 2)
        await fulfillment(of: [finished], timeout: 5)
        XCTAssertEqual(finishes.finished, ["latest"])
    }

    func testFlush_appliesAutoFinishSettingAtDeliveryNotAtParking() async throws {
        let plugin = NativePurchasesPlugin()
        let finishes = FinishRecorder()
        XCTAssertTrue(plugin.autoFinishTransactions)
        plugin.deliverTransactionUpdated(payload: ["transactionId": "1"], finish: finisher("parked", recorder: finishes))

        plugin.applyAutoFinishTransactionsSetting(false)
        let (call, recorder) = try makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)
        plugin.flushPendingTransactionUpdates()
        for _ in 0..<5 { await Task.yield() }
        try await Task.sleep(nanoseconds: 50_000_000)

        XCTAssertEqual(recorder.received.count, 1)
        XCTAssertEqual(recorder.received.first?["needsFinish"] as? Bool, true)
        XCTAssertTrue(finishes.finished.isEmpty, "manual mode set before delivery must leave the transaction unfinished")
        XCTAssertTrue(plugin.pendingTransactionUpdates.isEmpty)
    }

    func testMarkParkedTransactionUpdateFinished_replaysWithoutNeedsFinishOrSecondFinish() async throws {
        let plugin = NativePurchasesPlugin()
        let finishes = FinishRecorder()
        plugin.applyAutoFinishTransactionsSetting(false)
        plugin.deliverTransactionUpdated(payload: ["transactionId": "99"], finish: finisher("99", recorder: finishes))
        plugin.deliverTransactionUpdated(payload: ["transactionId": "100"], finish: finisher("100", recorder: finishes))

        plugin.markParkedTransactionUpdateFinished(transactionId: "99")
        let (call, recorder) = try makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)
        plugin.flushPendingTransactionUpdates()
        for _ in 0..<5 { await Task.yield() }

        XCTAssertEqual(recorder.received.count, 2)
        XCTAssertEqual(recorder.received[0]["transactionId"] as? String, "99")
        XCTAssertNil(recorder.received[0]["needsFinish"], "an already finished transaction must not be reported as needing finish")
        XCTAssertEqual(recorder.received[1]["needsFinish"] as? Bool, true)
        XCTAssertTrue(finishes.finished.isEmpty)
    }

    func testMarkParkedTransactionUpdateFinished_beforeTheUpdateIsQueuedAlsoDropsItsFinisher() async throws {
        for autoFinish in [false, true] {
            let plugin = NativePurchasesPlugin()
            let finishes = FinishRecorder()
            plugin.applyAutoFinishTransactionsSetting(autoFinish)
            plugin.markParkedTransactionUpdateFinished(transactionId: "55")
            plugin.deliverTransactionUpdated(payload: ["transactionId": "55"], finish: finisher("55", recorder: finishes))

            let (call, recorder) = try makeListenerCall()
            plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)
            plugin.flushPendingTransactionUpdates()
            for _ in 0..<5 { await Task.yield() }

            XCTAssertEqual(recorder.received.count, 1, "autoFinish=\(autoFinish)")
            XCTAssertNil(recorder.received.first?["needsFinish"], "autoFinish=\(autoFinish)")
            XCTAssertTrue(finishes.finished.isEmpty, "autoFinish=\(autoFinish)")
        }
    }

    func testFlush_deliversParkedUpdatesInOrderThenFinishesOnlyThose() async throws {
        let plugin = NativePurchasesPlugin()
        let finishes = FinishRecorder()
        let finishedBoth = expectation(description: "both finished")
        finishedBoth.expectedFulfillmentCount = 2
        plugin.deliverTransactionUpdated(
            payload: ["productIdentifier": "first"],
            finish: finisher("first", recorder: finishes, fulfilling: finishedBoth)
        )
        plugin.deliverTransactionUpdated(
            payload: ["productIdentifier": "second"],
            finish: finisher("second", recorder: finishes, fulfilling: finishedBoth)
        )

        let (call, recorder) = try makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)
        XCTAssertTrue(recorder.received.isEmpty, "payloads must not be emitted before the flush")
        XCTAssertTrue(finishes.finished.isEmpty)

        plugin.flushPendingTransactionUpdates()

        XCTAssertEqual(recorder.received.count, 2)
        XCTAssertEqual(recorder.received[0]["productIdentifier"] as? String, "first")
        XCTAssertEqual(recorder.received[1]["productIdentifier"] as? String, "second")
        XCTAssertTrue(plugin.pendingTransactionUpdates.isEmpty)
        await fulfillment(of: [finishedBoth], timeout: 5)
        XCTAssertEqual(finishes.finished, ["first", "second"])
    }

    func testFlush_doesNotFinishTransactionParkedAfterListenerWasRemoved() async throws {
        let plugin = NativePurchasesPlugin()
        let finishes = FinishRecorder()
        let (call, recorder) = try makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)
        plugin.removeEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)

        plugin.deliverTransactionUpdated(payload: ["productIdentifier": "in-flight"], finish: finisher("in-flight", recorder: finishes))
        plugin.flushPendingTransactionUpdates()
        await Task.yield()

        XCTAssertTrue(recorder.received.isEmpty)
        XCTAssertEqual(plugin.pendingTransactionUpdates.count, 1)
        XCTAssertTrue(finishes.finished.isEmpty, "a payload nobody consumed must stay unfinished so StoreKit can redeliver it")
    }

    func testDeliverTransactionUpdated_withListenerEmitsThenFinishes() async throws {
        let plugin = NativePurchasesPlugin()
        let finishes = FinishRecorder()
        let finished = expectation(description: "finished")
        let (call, recorder) = try makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)

        plugin.deliverTransactionUpdated(
            payload: ["productIdentifier": "live"],
            finish: finisher("live", recorder: finishes, fulfilling: finished)
        )

        XCTAssertEqual(recorder.received.count, 1)
        XCTAssertEqual(recorder.received.first?["productIdentifier"] as? String, "live")
        await fulfillment(of: [finished], timeout: 5)
        XCTAssertEqual(finishes.finished, ["live"])
    }

    func testDeliverTransactionUpdated_withoutFinishEmitsAndLeavesNothingPending() throws {
        let plugin = NativePurchasesPlugin()
        let (call, recorder) = try makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)

        plugin.deliverTransactionUpdated(payload: ["productIdentifier": "manual", "needsFinish": true])

        XCTAssertEqual(recorder.received.count, 1)
        XCTAssertEqual(recorder.received.first?["needsFinish"] as? Bool, true)
        XCTAssertTrue(plugin.pendingTransactionUpdates.isEmpty)
    }

    func testAddListener_flushesParkedUpdateAndFinishesAfterDelivery() async throws {
        let plugin = NativePurchasesPlugin()
        let finishes = FinishRecorder()
        let finished = expectation(description: "finished")
        plugin.deliverTransactionUpdated(
            payload: ["productIdentifier": "late.listener"],
            finish: finisher("late.listener", recorder: finishes, fulfilling: finished)
        )

        let recorder = CallRecorder()
        let addCall = try XCTUnwrap(CAPPluginCall(
            callbackId: "listener-callback",
            methodName: "addListener",
            options: ["eventName": NativePurchasesPlugin.transactionUpdatedEventName],
            success: { result, _ in
                recorder.record(result?.data ?? [:])
            },
            error: { _ in }
        ))
        plugin.addListener(addCall)

        await fulfillment(of: [finished], timeout: 5)
        XCTAssertEqual(recorder.received.count, 1)
        XCTAssertEqual(recorder.received.first?["productIdentifier"] as? String, "late.listener")
        XCTAssertEqual(finishes.finished, ["late.listener"])
        XCTAssertTrue(plugin.pendingTransactionUpdates.isEmpty)
    }

    func testAddListener_forOtherEventsDoesNotFlushTransactionUpdated() async throws {
        let plugin = NativePurchasesPlugin()
        let finishes = FinishRecorder()
        plugin.deliverTransactionUpdated(payload: ["productIdentifier": "keep"], finish: finisher("keep", recorder: finishes))

        let addCall = try XCTUnwrap(CAPPluginCall(
            callbackId: "other-callback",
            methodName: "addListener",
            options: ["eventName": "transactionVerificationFailed"],
            success: { _, _ in },
            error: { _ in }
        ))
        plugin.addListener(addCall)
        await Task.yield()
        await Task.yield()

        XCTAssertEqual(plugin.pendingTransactionUpdates.count, 1)
        XCTAssertTrue(finishes.finished.isEmpty)
    }

    func testRemoveAllListeners_waitsForTheFlushLockAndRemovesAfterwards() async throws {
        let plugin = NativePurchasesPlugin()
        let (listener, _) = try makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: listener)
        let removeCall = try XCTUnwrap(CAPPluginCall(
            callbackId: UUID().uuidString,
            methodName: "removeAllListeners",
            options: [:],
            success: { _, _ in },
            error: { _ in }
        ))
        let started = DispatchSemaphore(value: 0)
        let removed = DispatchSemaphore(value: 0)

        plugin.listenerStateLock.lock()
        DispatchQueue.global().async {
            started.signal()
            plugin.removeAllListeners(removeCall)
            removed.signal()
        }
        XCTAssertEqual(started.wait(timeout: .now() + 5), .success, "removal worker must reach the removeAllListeners entrypoint")
        let blockedWhileLocked = removed.wait(timeout: .now() + 0.3) == .timedOut
        XCTAssertTrue(blockedWhileLocked, "removeAllListeners must wait for an in-progress check-through-notify block")
        XCTAssertTrue(plugin.hasListeners(NativePurchasesPlugin.transactionUpdatedEventName))
        plugin.listenerStateLock.unlock()

        XCTAssertEqual(removed.wait(timeout: .now() + 5), .success)
        XCTAssertFalse(plugin.hasListeners(NativePurchasesPlugin.transactionUpdatedEventName))
    }

    func testRemoveAllListenersRacingTheFlush_neverFinishesAnUndeliveredUpdate() async throws {
        for iteration in 0..<200 {
            let plugin = NativePurchasesPlugin()
            let finishes = FinishRecorder()
            let (listener, recorder) = try makeListenerCall()
            plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: listener)
            let removeCall = try XCTUnwrap(CAPPluginCall(
                callbackId: UUID().uuidString,
                methodName: "removeAllListeners",
                options: [:],
                success: { _, _ in },
                error: { _ in }
            ))
            let removed = expectation(description: "removed \(iteration)")
            DispatchQueue.global().async {
                plugin.removeAllListeners(removeCall)
                removed.fulfill()
            }

            plugin.deliverTransactionUpdated(payload: ["productIdentifier": "race"], finish: finisher("race", recorder: finishes))
            await fulfillment(of: [removed], timeout: 5)
            for _ in 0..<5 { await Task.yield() }
            try await Task.sleep(nanoseconds: 1_000_000)

            let delivered = recorder.received.count
            XCTAssertEqual(finishes.finished.count, delivered, "iteration \(iteration): finished must equal delivered")
            XCTAssertEqual(delivered + plugin.pendingTransactionUpdates.count, 1, "iteration \(iteration): update lost")
            let retained = plugin.retainedEventArguments?.object(forKey: NativePurchasesPlugin.transactionUpdatedEventName) as? NSArray
            XCTAssertTrue((retained?.count ?? 0) == 0, "iteration \(iteration): payload retained in Capacitor's bucket")
        }
    }
}
