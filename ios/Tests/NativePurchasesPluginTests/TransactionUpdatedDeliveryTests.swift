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

    private func makeListenerCall() -> (CAPPluginCall, CallRecorder) {
        let recorder = CallRecorder()
        let call = CAPPluginCall(
            callbackId: UUID().uuidString,
            methodName: "addListener",
            options: [:],
            success: { result, _ in
                recorder.record(result?.data ?? [:])
            },
            error: { _ in }
        )
        return (call, recorder)
    }

    func testDeliverTransactionUpdated_retainsUntilFirstListener() {
        let plugin = NativePurchasesPlugin()
        plugin.deliverTransactionUpdated(payload: ["productIdentifier": "consumable.test"])
        XCTAssertFalse(plugin.hasListeners(NativePurchasesPlugin.transactionUpdatedEventName))

        let (call, recorder) = makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)

        XCTAssertEqual(recorder.received.count, 1)
        XCTAssertEqual(recorder.received.first?["productIdentifier"] as? String, "consumable.test")
    }

    func testDeliverTransactionUpdated_replaysRetainedEventsInOrder() {
        let plugin = NativePurchasesPlugin()
        plugin.deliverTransactionUpdated(payload: ["productIdentifier": "first"])
        plugin.deliverTransactionUpdated(payload: ["productIdentifier": "second"])

        let (call, recorder) = makeListenerCall()
        plugin.addEventListener(NativePurchasesPlugin.transactionUpdatedEventName, listener: call)

        XCTAssertEqual(recorder.received.count, 2)
        XCTAssertEqual(recorder.received[0]["productIdentifier"] as? String, "first")
        XCTAssertEqual(recorder.received[1]["productIdentifier"] as? String, "second")
    }

    func testAddListener_replaysRetainedTransactionUpdatedOnce() {
        let plugin = NativePurchasesPlugin()
        plugin.deliverTransactionUpdated(payload: ["productIdentifier": "late.listener"])

        let recorder = CallRecorder()
        let addCall = CAPPluginCall(
            callbackId: "listener-callback",
            methodName: "addListener",
            options: ["eventName": NativePurchasesPlugin.transactionUpdatedEventName],
            success: { result, _ in
                recorder.record(result?.data ?? [:])
            },
            error: { _ in }
        )
        plugin.addListener(addCall)

        XCTAssertEqual(recorder.received.count, 1)
        XCTAssertEqual(recorder.received.first?["productIdentifier"] as? String, "late.listener")
    }
}