import type { PluginListenerHandle } from '@capacitor/core';

export enum ATTRIBUTION_NETWORK {
  APPLE_SEARCH_ADS = 0,
  ADJUST = 1,
  APPSFLYER = 2,
  BRANCH = 3,
  TENJIN = 4,
  FACEBOOK = 5,
}

export enum PURCHASE_TYPE {
  /**
   * A type of SKU for in-app products.
   */
  INAPP = 'inapp',

  /**
   * A type of SKU for subscriptions.
   */
  SUBS = 'subs',
}

/**
 * Enum for billing features.
 * Currently, these are only relevant for Google Play Android users:
 * https://developer.android.com/reference/com/android/billingclient/api/BillingClient.FeatureType
 */
export enum BILLING_FEATURE {
  /**
   * Purchase/query for subscriptions.
   */
  SUBSCRIPTIONS,

  /**
   * Subscriptions update/replace.
   */
  SUBSCRIPTIONS_UPDATE,

  /**
   * Purchase/query for in-app items on VR.
   */
  IN_APP_ITEMS_ON_VR,

  /**
   * Purchase/query for subscriptions on VR.
   */
  SUBSCRIPTIONS_ON_VR,

  /**
   * Launch a price change confirmation flow.
   */
  PRICE_CHANGE_CONFIRMATION,
}
export enum PRORATION_MODE {
  UNKNOWN_SUBSCRIPTION_UPGRADE_DOWNGRADE_POLICY = 0,

  /**
   * Replacement takes effect immediately, and the remaining time will be
   * prorated and credited to the user. This is the current default behavior.
   */
  IMMEDIATE_WITH_TIME_PRORATION = 1,

  /**
   * Replacement takes effect immediately, and the billing cycle remains the
   * same. The price for the remaining period will be charged. This option is
   * only available for subscription upgrade.
   */
  IMMEDIATE_AND_CHARGE_PRORATED_PRICE = 2,

  /**
   * Replacement takes effect immediately, and the new price will be charged on
   * next recurrence time. The billing cycle stays the same.
   */
  IMMEDIATE_WITHOUT_PRORATION = 3,

  /**
   * Replacement takes effect when the old plan expires, and the new price will
   * be charged at the same time.
   */
  DEFERRED = 4,
}

/**
 * How Google Play replaces an active subscription when `purchaseProduct()` is called with `oldPurchaseToken`
 * (Android only). Passed by name and mapped natively to Play Billing's item-level `ReplacementMode` constants.
 * Do not pass numeric `PRORATION_MODE` values; use these names.
 *
 * - `WITH_TIME_PRORATION`: replace now; the remaining time is credited by moving the next billing date.
 * - `CHARGE_PRORATED_PRICE`: replace now and charge the price difference for the rest of the current period
 *   (upgrades only, where the price per unit of time increases).
 * - `WITHOUT_PRORATION`: replace now; the new price is charged at the next renewal.
 * - `CHARGE_FULL_PRICE`: replace now and charge the full price of the new plan.
 * - `DEFERRED`: replace at the next renewal.
 *
 * @since 8.10.0
 */
export type SubscriptionReplacementMode =
  'WITH_TIME_PRORATION' | 'CHARGE_PRORATED_PRICE' | 'WITHOUT_PRORATION' | 'CHARGE_FULL_PRICE' | 'DEFERRED';

export enum PACKAGE_TYPE {
  /**
   * A package that was defined with a custom identifier.
   */
  UNKNOWN = 'UNKNOWN',

  /**
   * A package that was defined with a custom identifier.
   */
  CUSTOM = 'CUSTOM',

  /**
   * A package configured with the predefined lifetime identifier.
   */
  LIFETIME = 'LIFETIME',

  /**
   * A package configured with the predefined annual identifier.
   */
  ANNUAL = 'ANNUAL',

  /**
   * A package configured with the predefined six month identifier.
   */
  SIX_MONTH = 'SIX_MONTH',

  /**
   * A package configured with the predefined three month identifier.
   */
  THREE_MONTH = 'THREE_MONTH',

  /**
   * A package configured with the predefined two month identifier.
   */
  TWO_MONTH = 'TWO_MONTH',

  /**
   * A package configured with the predefined monthly identifier.
   */
  MONTHLY = 'MONTHLY',

  /**
   * A package configured with the predefined weekly identifier.
   */
  WEEKLY = 'WEEKLY',
}

/**
 * Stable `code` string on rejected plugin calls on Android (Capacitor `error.code`).
 *
 * Use these values instead of parsing localized error messages. Unlisted Play response
 * codes appear as `UNKNOWN_<number>`. Non-purchased states use `PURCHASE_STATE_<number>`.
 *
 * @since 8.10.0
 * @platform android
 */
export type NativePurchasesAndroidErrorCode =
  | 'USER_CANCELED'
  | 'SERVICE_TIMEOUT'
  | 'SERVICE_UNAVAILABLE'
  | 'SERVICE_DISCONNECTED'
  | 'BILLING_UNAVAILABLE'
  | 'ITEM_UNAVAILABLE'
  | 'DEVELOPER_ERROR'
  | 'ERROR'
  | 'ITEM_ALREADY_OWNED'
  | 'ITEM_NOT_OWNED'
  | 'FEATURE_NOT_SUPPORTED'
  | 'NETWORK_ERROR'
  | 'PURCHASE_PENDING'
  | 'PURCHASE_NOT_FOUND'
  | 'PRODUCT_NOT_FOUND'
  | 'BILLING_CLIENT_CLOSED'
  | 'QUERY_PURCHASES_FAILED'
  | 'BILLING_INTERRUPTED'
  | 'BILLING_SETUP_TIMEOUT'
  | 'BILLING_SETUP_FAILED'
  | 'FINISH_TIMEOUT'
  | `UNKNOWN_${number}`
  | `PURCHASE_STATE_${number}`;

export enum INTRO_ELIGIBILITY_STATUS {
  /**
   * doesn't have enough information to determine eligibility.
   */
  INTRO_ELIGIBILITY_STATUS_UNKNOWN = 0,
  /**
   * The user is not eligible for a free trial or intro pricing for this product.
   */
  INTRO_ELIGIBILITY_STATUS_INELIGIBLE = 1,
  /**
   * The user is eligible for a free trial or intro pricing for this product.
   */
  INTRO_ELIGIBILITY_STATUS_ELIGIBLE = 2,
}

export interface Transaction {
  /**
   * Unique identifier for the transaction.
   *
   * @since 1.0.0
   * @platform ios Numeric string (e.g., "2000001043762129")
   * @platform android The Google Play purchase token (same value as `purchaseToken`), not the `GPA.` order ID in `orderId`
   */
  readonly transactionId: string;
  /**
   * Receipt data for validation (base64 encoded StoreKit receipt).
   *
   * **This is the full verified receipt payload from Apple StoreKit.**
   * Send this to your backend for server-side validation with Apple's receipt verification API.
   * The receipt remains available even after refund - server validation is required to detect refunded transactions.
   *
   * **For backend validation:**
   * - Use Apple's receipt verification API: https://buy.itunes.apple.com/verifyReceipt (production)
   * - Or sandbox: https://sandbox.itunes.apple.com/verifyReceipt
   * - This contains all transaction data needed for validation
   *
   * **Note:** Apple recommends migrating to App Store Server API v2 with `jwsRepresentation` for new implementations.
   * The legacy receipt verification API continues to work but may be deprecated in the future.
   *
   * @since 1.0.0
   * @platform ios Always present
   * @platform android Not available (use purchaseToken instead)
   * @example
   * ```typescript
   * const transaction = await NativePurchases.purchaseProduct({ ... });
   * if (transaction.receipt) {
   *   // Send to your backend for validation
   *   await fetch('/api/validate-receipt', {
   *     method: 'POST',
   *     body: JSON.stringify({ receipt: transaction.receipt })
   *   });
   * }
   * ```
   */
  readonly receipt?: string;
  /**
   * StoreKit 2 JSON Web Signature (JWS) payload describing the verified transaction.
   *
   * **This is the full verified receipt in JWS format (StoreKit 2).**
   * Send this to your backend when using Apple's App Store Server API v2 instead of raw receipts.
   * Only available when the transaction originated from StoreKit 2 APIs (e.g. Transaction.updates).
   *
   * **For backend validation:**
   * - Use Apple's App Store Server API v2 to decode and verify the JWS
   * - This is the modern alternative to the legacy receipt format
   * - Contains signed transaction information from Apple
   *
   * @since 7.13.2
   * @platform ios Present for StoreKit 2 transactions (iOS 15+)
   * @platform android Not available
   * @example
   * ```typescript
   * const transaction = await NativePurchases.purchaseProduct({ ... });
   * if (transaction.jwsRepresentation) {
   *   // Send to your backend for validation with App Store Server API v2
   *   await fetch('/api/validate-jws', {
   *     method: 'POST',
   *     body: JSON.stringify({ jws: transaction.jwsRepresentation })
   *   });
   * }
   * ```
   */
  readonly jwsRepresentation?: string;
  /**
   * An optional obfuscated identifier that uniquely associates the transaction with a user account in your app.
   *
   * PURPOSE:
   * - Fraud detection: Helps platforms detect irregular activity (e.g., many devices purchasing on the same account)
   * - User linking: Links purchases to in-game characters, avatars, or in-app profiles
   *
   * PLATFORM DIFFERENCES:
   * - iOS: Must be a valid UUID format (e.g., "550e8400-e29b-41d4-a716-446655440000")
   *        Apple's StoreKit 2 requires UUID format for the appAccountToken parameter
   * - Android: Can be any obfuscated string (max 64 chars), maps to Google Play's ObfuscatedAccountId
   *           Google recommends using encryption or one-way hash
   *
   * SECURITY REQUIREMENTS (especially for Android):
   * - DO NOT store Personally Identifiable Information (PII) like emails in cleartext
   * - Use encryption or a one-way hash to generate an obfuscated identifier
   * - Maximum length: 64 characters (both platforms)
   * - Storing PII in cleartext will result in purchases being blocked by Google Play
   *
   * IMPLEMENTATION EXAMPLE:
   * ```typescript
   * // For iOS: Generate a deterministic UUID from user ID
   * import { v5 as uuidv5 } from 'uuid';
   * const NAMESPACE = '6ba7b810-9dad-11d1-80b4-00c04fd430c8'; // Your app's namespace UUID
   * const appAccountToken = uuidv5(userId, NAMESPACE);
   *
   * // For Android: Can also use UUID or any hashed value
   * // The same UUID approach works for both platforms
   * ```
   */
  readonly appAccountToken?: string | null;
  /**
   * Product identifier associated with the transaction.
   *
   * @since 1.0.0
   * @platform ios Always present
   * @platform android Always present
   */
  readonly productIdentifier: string;
  /**
   * Purchase date of the transaction in ISO 8601 format.
   *
   * @since 1.0.0
   * @example "2025-10-28T06:03:19Z"
   * @platform ios Always present
   * @platform android Always present
   */
  readonly purchaseDate: string;
  /**
   * Indicates whether this transaction is the result of a subscription upgrade.
   *
   * Useful for understanding when StoreKit generated the transaction because
   * the customer moved from a lower tier to a higher tier plan.
   *
   * @since 7.13.2
   * @platform ios Present for auto-renewable subscriptions (iOS 15+)
   * @platform android Not available
   */
  readonly isUpgraded?: boolean;
  /**
   * Original purchase date of the transaction in ISO 8601 format.
   *
   * For subscription renewals, this shows the date of the original subscription purchase,
   * while purchaseDate shows the date of the current renewal.
   *
   * @since 1.0.0
   * @platform ios Present for subscriptions only
   * @platform android Not available
   */
  readonly originalPurchaseDate?: string;
  /**
   * Expiration date of the transaction in ISO 8601 format.
   *
   * Check this date to determine if a subscription is still valid.
   * Compare with current date: if expirationDate > now, subscription is active.
   *
   * @since 1.0.0
   * @platform ios Present for subscriptions only
   * @platform android Not available (query Google Play Developer API instead)
   */
  readonly expirationDate?: string;
  /**
   * Whether the subscription is still active/valid.
   *
   * For iOS subscriptions, check if isActive === true to verify an active subscription.
   * For expired or refunded iOS subscriptions, this will be false.
   *
   * @since 1.0.0
   * @platform ios Present for subscriptions only (true if expiration date is in the future)
   * @platform android Not available (check purchaseState === "1" instead)
   */
  readonly isActive?: boolean;
  /**
   * Date the transaction was revoked/refunded, in ISO 8601 format.
   *
   * Present when Apple revokes access due to an issue (e.g., refund or developer issue).
   *
   * @since 7.13.2
   * @platform ios Present for revoked transactions (iOS 15+)
   * @platform android Not available
   */
  readonly revocationDate?: string;
  /**
   * Reason why Apple revoked the transaction.
   *
   * Possible values:
   * - `"developerIssue"`: Developer-initiated refund or issue
   * - `"other"`: Apple-initiated (customer refund, billing problem, etc.)
   * - `"unknown"`: StoreKit didn't report a specific reason
   *
   * @since 7.13.2
   * @platform ios Present for revoked transactions (iOS 15+)
   * @platform android Not available
   */
  readonly revocationReason?: 'developerIssue' | 'other' | 'unknown';
  /**
   * Whether the subscription will be cancelled at the end of the billing cycle.
   *
   * - `true`: User has cancelled but subscription remains active until expiration
   * - `false`: Subscription will auto-renew
   * - `null`: Status unknown or not available
   *
   * @since 1.0.0
   * @default null
   * @platform ios Present for subscriptions only (boolean or null)
   * @platform android Always null (use Google Play Developer API for cancellation status)
   */
  readonly willCancel: boolean | null;
  /**
   * Current subscription state reported by StoreKit.
   *
   * Possible values:
   * - `"subscribed"`: Auto-renewing and in good standing
   * - `"expired"`: Lapsed with no access
   * - `"revoked"`: Access removed due to refund or issue
   * - `"inGracePeriod"`: Payment issue but still in grace access window
   * - `"inBillingRetryPeriod"`: StoreKit retrying failed billing
   * - `"unknown"`: StoreKit did not report a state
   *
   * @since 7.13.2
   * @platform ios Present for auto-renewable subscriptions (iOS 15+)
   * @platform android Not available
   */
  readonly subscriptionState?:
    'subscribed' | 'expired' | 'revoked' | 'inGracePeriod' | 'inBillingRetryPeriod' | 'unknown';
  /**
   * StoreKit billing plan type for auto-renewable subscriptions.
   *
   * - `"upFront"`: Standard subscription billing for the full billing period.
   * - `"monthly"`: Monthly billing with a 12-month commitment.
   * - `"unknown"`: StoreKit returned a future or unsupported value.
   *
   * @since 8.3.8
   * @platform ios Present for StoreKit transactions that include billing plan metadata.
   * @platform android Not available
   */
  readonly billingPlanType?: SubscriptionBillingPlanType;
  /**
   * Commitment metadata for monthly subscriptions with a 12-month commitment.
   *
   * Use `expirationDate` here only to display commitment progress. Continue using
   * the top-level `expirationDate` to decide whether the current billing period
   * grants entitlement access.
   *
   * @since 8.3.8
   * @platform ios Present for monthly commitment subscription transactions.
   * @platform android Not available
   */
  readonly commitmentInfo?: TransactionCommitmentInfo;
  /**
   * StoreKit renewal metadata for auto-renewable subscriptions.
   *
   * `willAutoRenew` here describes the next billing period. For monthly
   * commitment subscriptions, `commitmentInfo.willAutoRenew` describes whether
   * the next 12-month commitment renews after the current commitment ends.
   *
   * @since 8.3.8
   * @platform ios Present for verified subscription renewal info.
   * @platform android Not available
   */
  readonly renewalInfo?: SubscriptionRenewalInfo;
  /**
   * Currency code associated with StoreKit transaction pricing metadata.
   *
   * @since 8.3.8
   * @platform ios Present when StoreKit includes currency in the transaction payload.
   * @platform android Not available
   */
  readonly currencyCode?: string;
  /**
   * Purchase state of the transaction (numeric string value).
   *
   * **Android Values:**
   * - `"1"`: Purchase completed and valid (PURCHASED state)
   * - `"0"`: Payment pending (PENDING state, e.g., cash payment processing)
   * - Other numeric values: Various other states
   *
   * Always check `purchaseState === "1"` on Android to verify a valid purchase.
   * Refunded purchases typically disappear from getPurchases() rather than showing a different state.
   *
   * @since 1.0.0
   * @platform ios Not available (use isActive for subscriptions or receipt validation for IAP)
   * @platform android Always present
   */
  readonly purchaseState?: string;
  /**
   * Order ID associated with the transaction.
   *
   * Use this for server-side verification on Android. This is the Google Play order ID.
   *
   * @since 1.0.0
   * @example "GPA.1234-5678-9012-34567"
   * @platform ios Not available
   * @platform android Always present
   */
  readonly orderId?: string;
  /**
   * Purchase token associated with the transaction.
   *
   * **This is the full verified purchase token from Google Play.**
   * Send this to your backend for server-side validation with Google Play Developer API.
   * This is the Android equivalent of iOS's receipt field.
   *
   * **For backend validation:**
   * - Use Google Play Developer API v3 to verify the purchase
   * - API endpoint: androidpublisher.purchases.products.get() or purchases.subscriptions.get()
   * - This token contains all data needed for validation with Google servers
   * - Can also be used for subscription status checks and cancellation detection
   *
   * @since 1.0.0
   * @platform ios Not available (use receipt instead)
   * @platform android Always present
   * @example
   * ```typescript
   * const transaction = await NativePurchases.purchaseProduct({ ... });
   * if (transaction.purchaseToken) {
   *   // Send to your backend for validation
   *   await fetch('/api/validate-purchase', {
   *     method: 'POST',
   *     body: JSON.stringify({
   *       purchaseToken: transaction.purchaseToken,
   *       productId: transaction.productIdentifier
   *     })
   *   });
   * }
   * ```
   */
  readonly purchaseToken?: string;
  /**
   * Whether the purchase has been acknowledged.
   *
   * Purchases must be acknowledged within 3 days or they will be refunded.
   * By default, this plugin automatically acknowledges purchases unless you set
   * `autoAcknowledgePurchases: false` in purchaseProduct().
   *
   * @since 1.0.0
   * @platform ios Not available
   * @platform android Always present (should be true after successful purchase or manual acknowledgment)
   */
  readonly isAcknowledged?: boolean;
  /**
   * Quantity purchased.
   *
   * @since 1.0.0
   * @default 1
   * @platform ios 1 or higher (as specified in purchaseProduct call)
   * @platform android Always 1 (Google Play doesn't support quantity > 1)
   */
  readonly quantity?: number;
  /**
   * Product type.
   *
   * - `"inapp"`: One-time in-app purchase
   * - `"subs"`: Subscription
   *
   * @since 1.0.0
   * @platform ios Always present
   * @platform android Always present
   */
  readonly productType?: string;
  /**
   * Indicates how the user obtained access to the product.
   *
   * - `"purchased"`: The user purchased the product directly
   * - `"familyShared"`: The user has access through Family Sharing (another family member purchased it)
   *
   * This property is useful for:
   * - Detecting family sharing usage for analytics
   * - Implementing different features/limits for family-shared vs. directly purchased products
   * - Understanding your user acquisition channels
   *
   * @since 7.12.8
   * @platform ios Always present (iOS 15.0+, StoreKit 2)
   * @platform android Not available
   */
  readonly ownershipType?: 'purchased' | 'familyShared';
  /**
   * Indicates the server environment where the transaction was processed.
   *
   * - `"Sandbox"`: Transaction belongs to testing in the sandbox environment
   * - `"Production"`: Transaction belongs to a customer in the production environment
   * - `"Xcode"`: Transaction from StoreKit Testing in Xcode
   *
   * This property is useful for:
   * - Debugging and identifying test vs. production purchases
   * - Analytics and reporting (filtering out sandbox transactions)
   * - Server-side validation (knowing which Apple endpoint to use)
   * - Preventing test purchases from affecting production metrics
   *
   * @since 7.12.8
   * @platform ios Present on iOS 16.0+ only (not available on iOS 15)
   * @platform android Not available
   */
  readonly environment?: 'Sandbox' | 'Production' | 'Xcode';
  /**
   * Reason StoreKit generated the transaction.
   *
   * - `"purchase"`: Initial purchase that user made manually
   * - `"renewal"`: Automatically generated renewal for an auto-renewable subscription
   * - `"unknown"`: StoreKit did not return a reason
   *
   * @since 7.13.2
   * @platform ios Present on iOS 17.0+ (StoreKit 2 transactions)
   * @platform android Not available
   */
  readonly transactionReason?: 'purchase' | 'renewal' | 'unknown';
  /**
   * Whether the transaction is in a trial period.
   *
   * - `true`: Currently in free trial period
   * - `false`: Not in trial period
   *
   * @since 1.0.0
   * @platform ios Present for subscriptions with trial offers
   * @platform android Present for subscriptions with trial offers
   */
  readonly isTrialPeriod?: boolean;
  /**
   * Whether the transaction is in an introductory price period.
   *
   * Introductory pricing is a discounted rate, different from a free trial.
   *
   * - `true`: Currently using introductory pricing
   * - `false`: Not in intro period
   *
   * @since 1.0.0
   * @platform ios Present for subscriptions with intro pricing
   * @platform android Present for subscriptions with intro pricing
   */
  readonly isInIntroPricePeriod?: boolean;
  /**
   * Whether the transaction is in a grace period.
   *
   * Grace period allows users to fix payment issues while maintaining access.
   * You typically want to continue providing access during this time.
   *
   * - `true`: Subscription payment failed but user still has access
   * - `false`: Not in grace period
   *
   * @since 1.0.0
   * @platform ios Present for subscriptions in grace period
   * @platform android Present for subscriptions in grace period
   */
  readonly isInGracePeriod?: boolean;
  /**
   * Whether the StoreKit transaction still needs to be finished with `finishTransaction()`.
   *
   * Present when the transaction is returned from `getUnfinishedTransactions()` or from
   * `transactionUpdated` while `autoFinishTransactions` is `false`.
   *
   * @since 8.9.0
   * @platform ios Present when the transaction is unfinished in StoreKit 2
   * @platform android Present on `transactionUpdated` purchased events when `autoFinishTransactions` is `false` and the purchase is not acknowledged; not set by `getUnfinishedTransactions()`
   */
  readonly needsFinish?: boolean;
  /**
   * Why StoreKit could not verify this transaction. Treat the transaction as untrusted and do not
   * grant entitlements from it.
   *
   * Present only on unverified entries returned by `getUnfinishedTransactions({ includeUnverified: true })`.
   *
   * @since 8.9.7
   * @platform ios Present when StoreKit reports the transaction as unverified
   * @platform android Not available (Play Billing has no client-side unverified state)
   */
  readonly verificationError?: string;
}

export interface TransactionVerificationFailedEvent {
  /**
   * Identifier of the transaction that failed verification.
   *
   * @since 7.13.2
   * @platform ios Present when StoreKit reports an unverified transaction
   * @platform android Not available
   */
  readonly transactionId: string;
  /**
   * Localized error message describing why verification failed.
   *
   * @since 7.13.2
   * @platform ios Always present
   * @platform android Not available
   */
  readonly error: string;
}

/**
 * Represents the App Transaction information from StoreKit 2.
 * This provides details about when the user originally downloaded or purchased the app,
 * which is useful for determining if users are entitled to features from earlier business models.
 *
 * @see https://developer.apple.com/documentation/storekit/supporting-business-model-changes-by-using-the-app-transaction
 * @since 7.16.0
 */
export interface AppTransaction {
  /**
   * The app version that the user originally purchased or downloaded.
   *
   * Use this to determine if users who originally downloaded an earlier version
   * should be entitled to features that were previously free or included.
   *
   * For iOS: This is the `CFBundleShortVersionString` (e.g., "1.0.0")
   * For Android: This is the `versionName` from Google Play (e.g., "1.0.0")
   *
   * @example "1.0.0"
   * @since 7.16.0
   * @platform ios Always present (iOS 16+)
   * @platform android Always present
   */
  readonly originalAppVersion: string;

  /**
   * The date when the user originally purchased or downloaded the app.
   * ISO 8601 format.
   *
   * @example "2023-06-15T10:30:00Z"
   * @since 7.16.0
   * @platform ios Always present (iOS 16+)
   * @platform android Always present
   */
  readonly originalPurchaseDate: string;

  /**
   * The bundle identifier of the app.
   *
   * @example "com.example.myapp"
   * @since 7.16.0
   * @platform ios Always present (iOS 16+)
   * @platform android Always present (package name)
   */
  readonly bundleId: string;

  /**
   * The current app version installed on the device.
   *
   * @example "2.0.0"
   * @since 7.16.0
   * @platform ios Always present
   * @platform android Always present
   */
  readonly appVersion: string;

  /**
   * The server environment where the app was originally purchased.
   *
   * @since 7.16.0
   * @platform ios Present (iOS 16+)
   * @platform android Not available (always null)
   */
  readonly environment?: 'Sandbox' | 'Production' | 'Xcode' | null;

  /**
   * The JWS (JSON Web Signature) representation of the app transaction.
   * Can be sent to your backend for server-side verification.
   *
   * @since 7.16.0
   * @platform ios Present (iOS 16+)
   * @platform android Not available
   */
  readonly jwsRepresentation?: string;
}

export interface SubscriptionPeriod {
  /**
   * The Subscription Period number of unit.
   */
  readonly numberOfUnits: number;
  /**
   * The Subscription Period unit.
   */
  readonly unit: number;
  /**
   * Human-readable subscription period unit.
   *
   * @since 8.3.8
   */
  readonly unitString?: 'day' | 'week' | 'month' | 'year' | 'unknown';
}

export type SubscriptionBillingPlanType = 'upFront' | 'monthly' | 'unknown';

export interface ProductCommitmentInfo {
  /**
   * Total commitment price in the local currency.
   */
  readonly price?: number;
  /**
   * Formatted total commitment price.
   */
  readonly priceString?: string;
  /**
   * Full commitment period.
   */
  readonly period?: SubscriptionPeriod;
}

export interface SubscriptionPricingTerms {
  /**
   * Billing plan represented by this pricing entry.
   */
  readonly billingPlanType?: SubscriptionBillingPlanType;
  /**
   * Total commitment details for this billing plan.
   */
  readonly commitmentInfo?: ProductCommitmentInfo;
  /**
   * Formatted price for each billing period.
   */
  readonly billingDisplayPrice?: string;
  /**
   * Numeric price for each billing period.
   */
  readonly billingPrice?: number;
  /**
   * Duration of each billing period.
   */
  readonly billingPeriod?: SubscriptionPeriod;
  /**
   * StoreKit subscription offers that apply to this billing plan.
   */
  readonly subscriptionOffers?: StoreKitSubscriptionOffer[];
}

export interface StoreKitSubscriptionOffer {
  /**
   * StoreKit offer identifier.
   */
  readonly identifier?: string;
  /**
   * StoreKit offer type.
   */
  readonly type?: string;
  /**
   * Offer price in the local currency.
   */
  readonly price?: number;
  /**
   * Formatted offer price.
   */
  readonly priceString?: string;
  /**
   * Offer billing period.
   */
  readonly period?: SubscriptionPeriod;
  /**
   * Number of periods the offer applies to.
   */
  readonly periodCount?: number;
  /**
   * StoreKit offer payment mode.
   */
  readonly paymentMode?: string;
}

export interface TransactionCommitmentInfo {
  /**
   * Current billing period number within the commitment.
   */
  readonly billingPeriodNumber?: number;
  /**
   * Total number of billing periods in the commitment.
   */
  readonly totalBillingPeriods?: number;
  /**
   * End of the full commitment, in ISO 8601 format.
   */
  readonly expirationDate?: string;
  /**
   * Total commitment price in the local currency.
   */
  readonly price?: number;
}

export interface RenewalCommitmentInfo {
  /**
   * Product StoreKit will renew into after the commitment ends.
   */
  readonly autoRenewProductId?: string;
  /**
   * Whether the subscription renews into another commitment after the current commitment ends.
   */
  readonly willAutoRenew?: boolean;
  /**
   * Billing plan StoreKit will use for the next commitment or renewal.
   */
  readonly renewalBillingPlanType?: SubscriptionBillingPlanType;
  /**
   * Renewal date for the next commitment or renewal, in ISO 8601 format.
   */
  readonly renewalDate?: string;
  /**
   * Renewal price in the local currency.
   */
  readonly renewalPrice?: number;
}

export interface SubscriptionRenewalInfo {
  /**
   * Whether the next billing period will renew.
   */
  readonly willAutoRenew?: boolean;
  /**
   * Product StoreKit will renew into for the next billing period.
   */
  readonly autoRenewProductId?: string;
  /**
   * Billing plan StoreKit will use for the next billing period.
   */
  readonly renewalBillingPlanType?: SubscriptionBillingPlanType;
  /**
   * Next billing period renewal date, in ISO 8601 format.
   */
  readonly renewalDate?: string;
  /**
   * Next billing period renewal price in the local currency.
   */
  readonly renewalPrice?: number;
  /**
   * Currency code for renewal pricing metadata.
   */
  readonly currencyCode?: string;
  /**
   * Commitment renewal metadata for monthly subscriptions with a 12-month commitment.
   */
  readonly commitmentInfo?: RenewalCommitmentInfo;
}

export interface SKProductDiscount {
  /**
   * The Product discount identifier.
   */
  readonly identifier: string;
  /**
   * The Product discount type.
   *
   * iOS values: 0 = introductory, 1 = promotional, 2 = win-back.
   */
  readonly type: number;
  /**
   * The Product discount price.
   */
  readonly price: number;
  /**
   * Formatted price of the item, including its currency sign, such as €3.99.
   */
  readonly priceString: string;
  /**
   * The Product discount currency symbol.
   */
  readonly currencySymbol: string;
  /**
   * The Product discount currency code.
   */
  readonly currencyCode: string;
  /**
   * The Product discount paymentMode.
   */
  readonly paymentMode: number;
  /**
   * The Product discount number Of Periods.
   */
  readonly numberOfPeriods: number;
  /**
   * The Product discount subscription period.
   */
  readonly subscriptionPeriod: SubscriptionPeriod;
}

/**
 * Android one-time product discount display metadata.
 *
 * @platform android Populated for discounted one-time purchase offers when available.
 * @platform ios Not available
 */
export interface OneTimePurchaseOfferDiscount {
  /**
   * Percentage discount off the full price.
   */
  readonly percentageDiscount?: number;
  /**
   * Absolute discount amount in micro-units (1,000,000 micro-units = 1 currency unit).
   */
  readonly discountAmountMicros?: number;
}

export interface Product {
  /**
   * Product Id.
   *
   * Android subscriptions note:
   * - `identifier` is the base plan ID (`offerDetails.getBasePlanId()`).
   * - `planIdentifier` is the subscription product ID (`productDetails.getProductId()`).
   *
   * Android one-time products note:
   * - `identifier` is the Google Play product ID (`productDetails.getProductId()`).
   * - When multiple offers exist, `getProducts()` returns one entry per eligible offer.
   *
   * If you group/filter Android subscription results by `identifier`, you are grouping by base plan.
   */
  readonly identifier: string;
  /**
   * Description of the product.
   */
  readonly description: string;
  /**
   * Title of the product.
   */
  readonly title: string;
  /**
   * Price of the product in the local currency.
   */
  readonly price: number;
  /**
   * Formatted price of the item, including its currency sign, such as €3.99.
   *
   * Android subscriptions: set from the standard recurring pricing phase (see
   * `ProductPayloadMapper`). When the offer has an introductory phase, `introductoryPrice`
   * describes that phase, so a pre purchase message should include both or defer confirmation
   * to the store sheet.
   */
  readonly priceString: string;
  /**
   * Currency code for price and original price.
   */
  readonly currencyCode: string;
  /**
   * Currency symbol for price and original price.
   */
  readonly currencySymbol: string;
  /**
   * Boolean indicating if the product is sharable with family
   */
  readonly isFamilyShareable: boolean;
  /**
   * Group identifier for the product.
   */
  readonly subscriptionGroupIdentifier: string;
  /**
   * Android subscriptions only: Google Play product identifier tied to the offer/base plan set.
   */
  readonly planIdentifier?: string;
  /**
   * Android: offer token required when purchasing a specific subscription or one-time offer.
   *
   * Pass it to `purchaseProduct({ offerToken })` to buy this exact offer. It belongs to the
   * query that returned it and goes stale, so read it from the same `getProducts()` /
   * `getProduct()` call you purchase from.
   */
  readonly offerToken?: string;
  /**
   * Android: offer identifier (null/undefined for base offers).
   */
  readonly offerId?: string | null;
  /**
   * Android one-time products only: purchase option identifier (for example `buy-option`).
   *
   * @platform android Present on one-time purchase offers when available.
   * @platform ios Not available
   */
  readonly purchaseOptionId?: string;
  /**
   * Android one-time products only: full price before discount, in the local currency.
   *
   * @platform android Present on discounted one-time purchase offers when available.
   * @platform ios Not available
   */
  readonly fullPrice?: number;
  /**
   * Android one-time products only: discount metadata for discounted offers.
   *
   * @platform android Present on discounted one-time purchase offers when available.
   * @platform ios Not available
   */
  readonly discountDisplayInfo?: OneTimePurchaseOfferDiscount;
  /**
   * iOS subscriptions only: StoreKit pricing terms by billing plan.
   *
   * For subscriptions with a monthly billing plan and 12-month commitment, this
   * includes both the standard up-front plan and the monthly commitment plan.
   * Display both `billingDisplayPrice` and `commitmentInfo.priceString` before
   * starting a monthly commitment purchase.
   *
   * @since 8.3.8
   * @platform ios Present on supported StoreKit subscription products.
   * @platform android Not available
   */
  readonly pricingTerms?: SubscriptionPricingTerms[];
  /**
   * Recurring billing period for subscription products.
   *
   * @platform ios From StoreKit `subscription.subscriptionPeriod`.
   * @platform android From the standard pricing phase billing period when recurrence is
   * infinite recurring, or finite recurring on installment offers (`ProductPayloadMapper.applySubscriptionPricing`).
   * Omitted for prepaid (non-recurring) phases.
   */
  readonly subscriptionPeriod?: SubscriptionPeriod;
  /**
   * Android subscriptions only: committed payment count for installment base plans when Play
   * exposes it on the offer.
   *
   * @platform android From `InstallmentPlanDetails.getInstallmentPlanCommitmentPaymentsCount()`.
   * @platform ios Not available
   */
  readonly subscriptionBillingCycles?: number;
  /**
   * Introductory price for this product line when the store exposes it. Pair with `priceString`
   * for full subscription offer wording before purchase. It always describes what buying this
   * entry gives. iOS: from StoreKit introductory offers when available. Android base subscription
   * offers (`offerId` null): from the first pricing phase when multiple phases exist (intro then
   * recurring), else null. On Google Play a free trial or intro price is a separate offer on the
   * base plan, so a base plan entry is usually null even when the plan has a trial; that trial is
   * reported on the offer's own entry. Android promotional offer lines (`offerId` set): that
   * offer's own leading phase when it is introductory, else null; buy it with that entry's
   * `offerToken`. Mapping matches `ProductPayloadMapper`.
   */
  readonly introductoryPrice: SKProductDiscount | null;
  /**
   * Whether the current store account is eligible for an introductory offer on this subscription.
   *
   * @platform ios Set from StoreKit `isEligibleForIntroOffer` when the product has an introductory offer.
   * @platform android Always `INTRO_ELIGIBILITY_STATUS_UNKNOWN` (Google Play filters ineligible offers in billing).
   * @since 8.8.3
   */
  readonly introEligibility?: INTRO_ELIGIBILITY_STATUS;
  /**
   * The Product discounts list.
   *
   * @platform ios Populated from StoreKit promotional offers when available.
   * @platform android On base subscription offers (`offerId` null), lists promotional offers on
   * the same base plan, each quoting its recurring phase (a trial only offer quotes its free
   * phase). A promotional offer line itself returns an empty array; its introductory phase is on
   * `introductoryPrice`.
   */
  readonly discounts: SKProductDiscount[];
}

export interface NativePurchasesPlugin {
  /**
   * Configure plugin-wide purchase finishing behavior.
   *
   * Call this as early as possible (ideally before other NativePurchases APIs). You can also set
   * `autoFinishTransactions` in `capacitor.config` under `plugins.NativePurchases` so iOS applies
   * the value before the native `transactionUpdated` listener starts.
   *
   * **`autoFinishTransactions` (default `true`)**
   *
   * - **iOS (StoreKit 2)**: When `true`, the plugin finishes transactions automatically for
   *   `transactionUpdated`, `restorePurchases`, and `purchaseProduct` (when
   *   `autoAcknowledgePurchases` is also true). When `false`, transactions stay unfinished until you call
   *   `finishTransaction()` (or `acknowledgePurchase()` with the transaction ID).
   * - **Android**: When `true`, `restorePurchases()` may auto-acknowledge unacknowledged purchases
   *   (recovery flow). When `false`, recovery does not acknowledge; use `acknowledgePurchase()`.
   *   `purchaseProduct()` auto-acknowledges only when both `autoFinishTransactions` and
   *   `autoAcknowledgePurchases` are true.
   *
   * **`autoAcknowledgePurchases`** applies only to the `purchaseProduct()` call and does not change
   * how the iOS `transactionUpdated` listener finishes transactions. Use this method (or config) for that.
   *
   * @param options.autoFinishTransactions When false, manual finishing/acknowledgment is required for the flows above.
   * @since 8.9.0
   *
   * @example
   * ```typescript
   * // capacitor.config.ts
   * export default {
   *   plugins: {
   *     NativePurchases: {
   *       autoFinishTransactions: false,
   *     },
   *   },
   * };
   *
   * // Optional runtime override (affects subsequent native operations)
   * await NativePurchases.configure({ autoFinishTransactions: false });
   * ```
   */
  configure(options?: { autoFinishTransactions?: boolean }): Promise<void>;

  /**
   * Restores a user's previous  and links their appUserIDs to any user's also using those .
   */
  restorePurchases(): Promise<void>;

  /**
   * Gets the App Transaction information, which provides details about when the user
   * originally downloaded or purchased the app.
   *
   * This is useful for implementing business model changes where you want to
   * grandfather users who originally downloaded an earlier version of the app.
   *
   * **Use Case Example:**
   * If your app was originally free but you're adding a subscription, you can use
   * `originalAppVersion` to check if users downloaded before the subscription was added
   * and give them free access.
   *
   * **Platform Notes:**
   * - **iOS**: Requires iOS 16.0+. Uses StoreKit 2's `AppTransaction.shared`.
   * - **Android**: Uses Google Play's install referrer data when available.
   *
   * @returns {Promise<{ appTransaction: AppTransaction }>} The app transaction info
   * @throws An error if the app transaction cannot be retrieved (iOS 15 or earlier)
   * @since 7.16.0
   *
   * @example
   * ```typescript
   * const { appTransaction } = await NativePurchases.getAppTransaction();
   *
   * // Check if user downloaded before version 2.0.0 (when subscription was added)
   * if (compareVersions(appTransaction.originalAppVersion, '2.0.0') < 0) {
   *   // User gets free access - they downloaded before subscriptions
   *   grantFreeAccess();
   * }
   * ```
   *
   * @see https://developer.apple.com/documentation/storekit/supporting-business-model-changes-by-using-the-app-transaction
   */
  getAppTransaction(): Promise<{ appTransaction: AppTransaction }>;

  /**
   * Compares the original app version from the App Transaction against a target version
   * to determine if the user is entitled to features from an earlier business model.
   *
   * This is a utility method that performs the version comparison natively, which can be
   * more reliable than JavaScript-based comparison for semantic versioning.
   *
   * **Use Case:**
   * Check if the user's original download version is older than a specific version
   * to determine if they should be grandfathered into free features.
   *
   * **Platform Differences:**
   * - iOS: Uses build number (CFBundleVersion) from AppTransaction. Requires iOS 16+.
   * - Android: Uses version name from PackageInfo (current installed version, not original).
   *
   * @param options - The comparison options
   * @param options.targetVersion - The Android version name to compare against (e.g., "2.0.0"). Used on Android only.
   * @param options.targetBuildNumber - The iOS build number to compare against (e.g., "42"). Used on iOS only.
   * @returns {Promise<{ isOlderVersion: boolean; originalAppVersion: string }>}
   *          - `isOlderVersion`: true if the user's original version is older than target
   *          - `originalAppVersion`: The user's original app version/build number for reference
   * @throws An error if the app transaction cannot be retrieved
   * @since 7.16.0
   *
   * @example
   * ```typescript
   * // Check if user downloaded before version 2.0.0/build 42 (when subscription was added)
   * const result = await NativePurchases.isEntitledToOldBusinessModel({
   *   targetVersion: '2.0.0',
   *   targetBuildNumber: '42'
   * });
   *
   * if (result.isOlderVersion) {
   *   console.log(`User downloaded v${result.originalAppVersion}, granting free access`);
   *   grantFreeAccess();
   * }
   * ```
   */
  isEntitledToOldBusinessModel(options: {
    targetVersion?: string;
    targetBuildNumber?: string;
  }): Promise<{ isOlderVersion: boolean; originalAppVersion: string }>;

  /**
   * Started purchase process for the given product.
   *
   * **Upgrade / downgrade a subscription (Android):** pass `oldPurchaseToken`, `oldProductIdentifier` and
   * `replacementMode` together, with `productType` set to PURCHASE_TYPE.SUBS. Partial replacement options are rejected,
   * and a `planIdentifier` that matches no base plan is rejected too (no first-offer fallback).
   * On iOS, purchase the other product of the same subscription group instead (StoreKit handles the change).
   *
   * On Android, `offerToken` selects which offer is charged. If the token is
   * missing from the product details returned by the plugin's query, the plugin
   * rejects the purchase instead of selecting another offer. Other failures can
   * also reject the purchase. Google Play may still show a different checkout,
   * for example if the offer stops being eligible after the query, so the final
   * price is not guaranteed.
   * Offer tokens come from a specific product query and go stale, so read
   * one from the same `getProducts()` / `getProduct()` call you purchase
   * from.
   *
   * For a **subscription** (`productType: 'subs'`) the order is: an explicit
   * `offerToken`, then the first offer whose base plan matches
   * `planIdentifier`, then the first offer the store returned.
   * `planIdentifier` is the **base plan id**, which `getProducts()` reports
   * as `Product.identifier`, not `Product.planIdentifier`, which holds the
   * Play product id. It is required unless an `offerToken` is given, since
   * a token already identifies one offer on its own.
   *
   * For a **one-time product** (`productType: 'inapp'`) there is no base
   * plan, so `planIdentifier` plays no part, and an `offerToken` selects one
   * of the product's purchase offers. Without a token no offer token is set
   * at all whenever the product still has a backward-compatible purchase
   * option, which leaves the choice to Play: it charges whichever buy
   * purchase option is marked backward-compatible, which is the first
   * *created* one by default and another only if one was marked
   * `legacyCompatible`. Either way it need not be the first offer
   * `getProducts()` returned. Only for a product with no backward-compatible
   * option does the first offer in the list get used. So pass the token
   * whenever a specific one-time offer matters.
   *
   * **Introductory offer eligibility (iOS only):** pass `introductoryOfferEligibilityJWS`, a compact JWS your
   * server signs with the App Store Server Library (`IntroductoryOfferEligibilitySignatureCreator`) for this
   * product and the customer's `appTransactionId`, to decide whether the introductory offer (for example a free
   * trial) applies. Read `appTransactionId` from the payload of `getAppTransaction()`'s `jwsRepresentation`
   * (iOS 16+), or natively from the `appTransactionID` property of a StoreKit 2 transaction (iOS 15+). Omit it to let the App Store
   * decide eligibility as before. It needs a native build made with Xcode 16.3+ (Swift 6.1); older builds and
   * Android ignore it.
   *
   * @param options - The product to purchase
   * @param options.productIdentifier - The product identifier of the product you want to purchase.
   * @param options.productType - Only Android, the type of product, can be inapp or subs. Will use inapp by default.
   * @param options.planIdentifier - Only Android, the identifier of the base plan you want to purchase from Google Play Console, the value `getProducts()` reports as `Product.identifier` for a subscription, not `Product.planIdentifier`. Required for Android subscriptions unless `offerToken` is given; ignored for one-time products and on iOS.
   * @param options.offerToken - Only Android, the offer token for the selected subscription or one-time product offer. Use the `offerToken` returned by `getProducts()` / `getProduct()`. For a subscription it takes precedence over `planIdentifier`, since it names one specific offer, and makes `planIdentifier` optional. When the token is absent from the plugin query result the purchase is rejected instead of falling back to another offer. Google Play may still change what the user can buy after the query. Offer tokens come from a specific product query and go stale, so read one from the same query you purchase from. Omit it to keep the previous behaviour.
   * @param options.quantity - Only iOS, the number of items you wish to purchase. Will use 1 by default.
   * @param options.billingPlanType - Only iOS, the StoreKit subscription billing plan to purchase. Use `"monthly"` for a monthly subscription with a 12-month commitment. Requires iOS 26.4+ and Xcode 26.5 SDK support.
   * @param options.appAccountToken - Optional identifier uniquely associated with the user's account in your app.
   *                                  PLATFORM REQUIREMENTS:
   *                                  - iOS: Must be a valid UUID format (StoreKit 2 requirement)
   *                                  - Android: Can be any obfuscated string (max 64 chars), maps to ObfuscatedAccountId
   *                                  SECURITY: DO NOT use PII like emails in cleartext - use UUID or hashed value.
   *                                  RECOMMENDED: Use UUID v5 with deterministic generation for cross-platform compatibility.
   * @param options.introductoryOfferEligibilityJWS - Only iOS, a compact JWS signed by your server that tells the App Store whether
   *                                                  this customer is eligible for the product's introductory offer
   *                                                  (`Product.PurchaseOption.introductoryOfferEligibility(compactJWS:)`). Create it with the
   *                                                  App Store Server Library (`IntroductoryOfferEligibilitySignatureCreator`) on your server for this
   *                                                  product and the customer's `appTransactionId`. The plugin does not return `appTransactionId` as a
   *                                                  field: read the `appTransactionId` claim from the payload of `getAppTransaction()`'s
   *                                                  `jwsRepresentation` (iOS 16+), or natively from StoreKit's `AppTransaction.appTransactionID`
   *                                                  (iOS 16+) or `Transaction.appTransactionID` (iOS 15+), both back-deployed by Apple.
   *                                                  Omit it to let the App Store decide eligibility as before.
   *                                                  Requires a native build made with Xcode 16.3+ (Swift 6.1, iOS 18.4 SDK); older builds ignore it.
   *                                                  The purchase option itself is back-deployed to iOS 15.
   * @param options.isConsumable - Only Android, when true the purchase token is consumed after granting entitlement (for consumable in-app items). Defaults to false.
   * @param options.autoAcknowledgePurchases - When false, this purchase is not auto-finished/acknowledged when
   *                                           `autoFinishTransactions` is also true. Does not disable auto-finishing on
   *                                           the iOS `transactionUpdated` listener; use `configure({ autoFinishTransactions: false })`
   *                                           for manual finishing across purchase and recovery flows. Defaults to true.
   *                                           - **Android**: Must acknowledge within 3 days or Google Play will refund
   *                                           - **iOS**: Unfinished transactions remain in the queue and may block future purchases
   * @param options.oldPurchaseToken - Only Android, the purchase token of the active subscription to replace (upgrade / downgrade).
   *                                   When set, `oldProductIdentifier` and `replacementMode` are required and `productType` must be `subs`.
   *                                   On iOS, purchasing another product of the same subscription group is already the upgrade / downgrade.
   *                                   Call `isSubscriptionReplacementSupported()` first: older native builds ignore this option, which would
   *                                   create a second subscription instead of replacing the first one.
   * @param options.oldProductIdentifier - Only Android, the product identifier of the subscription being replaced.
   * @param options.replacementMode - Only Android, how Google Play replaces the old subscription (see `SubscriptionReplacementMode`).
   *                                  Google recommends `CHARGE_PRORATED_PRICE` for upgrades and `DEFERRED` for downgrades between different subscription products.
   *                                  When `oldProductIdentifier` equals `productIdentifier` (a base plan change within the same subscription),
   *                                  use `CHARGE_FULL_PRICE` or `WITHOUT_PRORATION` for auto-renewing base plans.
   *                                  For prepaid destination base plans, use `CHARGE_FULL_PRICE` only; `WITHOUT_PRORATION` and other modes fail on Play.
   *                                  Play rejects an installment base plan changing to a non-installment base plan within the same product regardless of mode.
   */
  purchaseProduct(options: {
    productIdentifier: string;
    planIdentifier?: string;
    offerToken?: string;
    productType?: PURCHASE_TYPE;
    quantity?: number;
    billingPlanType?: 'monthly' | 'upFront';
    appAccountToken?: string;
    introductoryOfferEligibilityJWS?: string;
    isConsumable?: boolean;
    autoAcknowledgePurchases?: boolean;
    oldPurchaseToken?: string;
    oldProductIdentifier?: string;
    replacementMode?: SubscriptionReplacementMode;
  }): Promise<Transaction>;

  /**
   * Whether this native build can replace a subscription (`oldPurchaseToken` / `replacementMode` in `purchaseProduct()`).
   *
   * Use it before an upgrade / downgrade: a native build without this feature ignores the replacement options,
   * so the purchase would become a second subscription instead of replacing the current one.
   * On native builds that predate this method the call rejects (not implemented): treat a rejection as not supported.
   *
   * @returns `supported: true` on Android builds that support replacement; `false` on iOS (StoreKit replaces
   *          within a subscription group automatically) and on web.
   * @since 8.10.0
   * @platform android Returns true
   * @platform ios Returns false (not needed)
   *
   * @example
   * ```typescript
   * // Android. On iOS, purchase the other product of the same subscription group instead.
   * let supported = false;
   * try {
   *   ({ supported } = await NativePurchases.isSubscriptionReplacementSupported());
   * } catch {
   *   // The native build predates this method: treat it as not supported.
   * }
   * const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.SUBS });
   * const current = purchases.find((p) => p.productIdentifier === 'basic');
   * if (supported && current?.purchaseToken) {
   *   await NativePurchases.purchaseProduct({
   *     productIdentifier: 'premium',
   *     planIdentifier: 'monthly',
   *     productType: PURCHASE_TYPE.SUBS,
   *     oldPurchaseToken: current.purchaseToken,
   *     oldProductIdentifier: current.productIdentifier,
   *     replacementMode: 'CHARGE_PRORATED_PRICE',
   *   });
   * }
   * ```
   */
  isSubscriptionReplacementSupported(): Promise<{ supported: boolean }>;

  /**
   * Gets the product info associated with a list of product identifiers.
   *
   * @param options - The product identifiers you wish to retrieve information for
   * @param options.productIdentifiers - Array of product identifiers
   * @param options.productType - Only Android, the type of product, can be inapp or subs. Will use inapp by default.
   * @returns - The requested product info
   */
  getProducts(options: { productIdentifiers: string[]; productType?: PURCHASE_TYPE }): Promise<{ products: Product[] }>;

  /**
   * Gets the product info for a single product identifier.
   *
   * **⚠️ Warning:** Do not call `getProduct` concurrently using `Promise.all`.
   * The underlying native billing client does not support concurrent product
   * queries, and doing so causes a race condition that may result in errors
   * or missing data. To fetch multiple products at once, use `getProducts`
   * instead — it accepts an array of identifiers and is race-condition-free.
   *
   * @example
   * // ❌ Avoid: causes race condition
   * const [a, b] = await Promise.all([
   *   NativePurchases.getProduct({ productIdentifier: 'id1' }),
   *   NativePurchases.getProduct({ productIdentifier: 'id2' }),
   * ]);
   *
   * // ✅ Correct: use getProducts for multiple identifiers
   * const { products } = await NativePurchases.getProducts({ productIdentifiers: ['id1', 'id2'] });
   *
   * @param options - The product identifier you wish to retrieve information for
   * @param options.productIdentifier - The product identifier
   * @param options.productType - Only Android, the type of product, can be inapp or subs. Will use inapp by default.
   * @returns - The requested product info
   */
  getProduct(options: { productIdentifier: string; productType?: PURCHASE_TYPE }): Promise<{ product: Product }>;

  /**
   * Check if billing is supported for the current device.
   *
   *
   */
  isBillingSupported(): Promise<{ isBillingSupported: boolean }>;
  /**
   * Get the native Capacitor plugin version
   *
   * @returns {Promise<{ id: string }>} an Promise with version for this device
   * @throws An error if the something went wrong
   */
  getPluginVersion(): Promise<{ version: string }>;

  /**
   * Gets all the user's purchases (both in-app purchases and subscriptions).
   * This method queries the platform's purchase history for the current user.
   *
   * @param options - Optional parameters for filtering purchases
   * @param options.productType - Only Android, filter by product type (inapp or subs). If not specified, returns both types.
   * @param options.appAccountToken - Optional filter to restrict results to purchases that used the provided account token.
   *                                   Must be the same identifier used during purchase (UUID format for iOS, any obfuscated string for Android).
   *                                   iOS: UUID format required. Android: Maps to ObfuscatedAccountId.
   * @param options.onlyCurrentEntitlements - iOS only. When `false` (default), uses `Transaction.all` which returns every
   *                                           transaction ever recorded on the device. When `true`, uses
   *                                           `Transaction.currentEntitlements` which is scoped to the signed-in Apple ID
   *                                           and only includes currently active entitlements. Set to `true` to prevent
   *                                           cross-account purchase leakage on shared or refurbished devices.
   * @returns {Promise<{ purchases: Transaction[] }>} Promise that resolves with array of user's purchases
   * @throws An error if the purchase query fails
   * @since 7.2.0
   */
  getPurchases(options?: {
    productType?: PURCHASE_TYPE;
    appAccountToken?: string;
    onlyCurrentEntitlements?: boolean;
  }): Promise<{ purchases: Transaction[] }>;

  /**
   * Opens the platform's native subscription management page.
   * This allows users to view, modify, or cancel their subscriptions.
   *
   * - iOS: Opens the App Store subscription management page for the current app
   * - Android: Opens the Google Play subscription management page
   *
   * @returns {Promise<void>} Promise that resolves when the management page is opened
   * @throws An error if the subscription management page cannot be opened
   * @since 7.10.0
   */
  manageSubscriptions(): Promise<void>;

  /**
   * Presents the App Store offer code redemption sheet so users can redeem a subscription offer code in your app.
   *
   * iOS: Uses StoreKit's `AppStore.presentOfferCodeRedeemSheet(in:)` to display the system redemption UI (iOS 16.0+).
   *
   * @returns {Promise<void>} Promise that resolves when the redemption sheet is presented
   * @throws An error if the offer code redemption sheet cannot be presented
   * @since 8.6.0
   * @platform ios
   *
   * @see https://developer.apple.com/documentation/storekit/appstore/presentoffercoderedeemsheet(in:)
   */
  presentOfferCodeRedeemSheet(): Promise<void>;

  /**
   * Manually acknowledge/finish a purchase transaction.
   *
   * Call this when automatic finishing or acknowledgment is disabled, for example
   * `purchaseProduct({ autoAcknowledgePurchases: false })`, `configure({ autoFinishTransactions: false })`
   * (Android recovery or iOS updates), or when a returned transaction has `needsFinish: true`.
   *
   * **Platform Behavior:**
   * - **Android**: Acknowledges the purchase with Google Play. Must be called within 3 days or the purchase will be refunded.
   * - **iOS**: Finishes the transaction with StoreKit 2. Unfinished transactions remain in the queue and may block future purchases.
   *
   * **Acknowledgment Options:**
   *
   * **1. Client-side (this method)**: Call from your app after validation
   * ```typescript
   * await NativePurchases.acknowledgePurchase({
   *   purchaseToken: transaction.purchaseToken  // Android: purchaseToken, iOS: transactionId
   * });
   * ```
   *
   * **2. Server-side (Android only, recommended for security)**: Use Google Play Developer API v3
   * - Endpoint: `POST https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{packageName}/purchases/products/{productId}/tokens/{token}:acknowledge`
   * - Requires OAuth 2.0 authentication with appropriate scopes
   * - See: https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.products/acknowledge
   * - For subscriptions: Use `/purchases/subscriptions/{subscriptionId}/tokens/{token}:acknowledge` instead
   * - Note: iOS has no server-side finish API
   *
   * **When to use manual acknowledgment:**
   * - Server-side validation: Verify the purchase with your backend before acknowledging
   * - Entitlement delivery: Ensure user receives content/features before acknowledging
   * - Multi-step workflows: Complete all steps before final acknowledgment
   * - Security: Prevent client-side manipulation by handling acknowledgment server-side (Android only)
   *
   * @param options - The purchase to acknowledge
   * @param options.purchaseToken - The purchase token (Android) or transaction ID as string (iOS) from the Transaction object
   * @returns {Promise<void>} Promise that resolves when the purchase is acknowledged/finished
   * @throws An error if acknowledgment/finishing fails or transaction not found
   * @platform android Acknowledges the purchase with Google Play
   * @platform ios Finishes the transaction with StoreKit 2
   * @since 7.14.0
   *
   * @example
   * ```typescript
   * // Client-side acknowledgment
   * const transaction = await NativePurchases.purchaseProduct({
   *   productIdentifier: 'premium_feature',
   *   autoAcknowledgePurchases: false
   * });
   *
   * // Validate with your backend
   * const isValid = await fetch('/api/validate-purchase', {
   *   method: 'POST',
   *   body: JSON.stringify({ purchaseToken: transaction.purchaseToken })
   * });
   *
   * if (isValid) {
   *   // Option 1: Acknowledge from client
   *   await NativePurchases.acknowledgePurchase({
   *     purchaseToken: transaction.purchaseToken
   *   });
   *
   *   // Option 2: Or let your backend acknowledge via Google Play API
   *   // Your backend calls Google Play Developer API
   * }
   * ```
   */
  acknowledgePurchase(options: { purchaseToken: string }): Promise<void>;

  /**
   * Finish a StoreKit 2 transaction on iOS after you validate delivery on your backend.
   *
   * Equivalent to `acknowledgePurchase({ purchaseToken: transactionId })` on iOS. Safe to call more
   * than once; finishing an already finished transaction resolves successfully.
   *
   * A transaction StoreKit could not verify is rejected unless `allowUnverified` is `true`. Finishing
   * one only removes it from the queue so StoreKit stops re-delivering it; never grant entitlements from it.
   *
   * **Android**: Acknowledges the purchase, using `transactionId` as the purchase token. Use
   * `consumePurchase({ purchaseToken })` instead for consumables that must be purchasable again.
   * `allowUnverified` has no effect because Play Billing has no client-side unverified state.
   *
   * @param options.transactionId Transaction ID from the `Transaction` object (numeric string on iOS, purchase token on Android).
   * @param options.allowUnverified Finish the transaction even if StoreKit could not verify it. Defaults to `false`. Since 8.9.7.
   * @since 8.9.0
   * @platform ios Finishes the transaction with StoreKit 2
   * @platform android Acknowledges the purchase with Google Play
   */
  finishTransaction(options: { transactionId: string; allowUnverified?: boolean }): Promise<void>;

  /**
   * Returns transactions that still need finishing on iOS, or unacknowledged purchases on Android.
   *
   * Use on app launch when `autoFinishTransactions` is `false` to recover work after a restart.
   *
   * **Android recovery:** After validation, call `consumePurchase({ purchaseToken })` for consumable
   * in-app products (acknowledges and consumes). Call `acknowledgePurchase({ purchaseToken })` for
   * non-consumables and subscriptions. Includes only purchases in the `PURCHASED` state that are not
   * yet acknowledged. Pending purchases are excluded until Google Play marks them purchased.
   *
   * **Unverified transactions:** With `includeUnverified: true`, iOS also returns transactions StoreKit
   * could not verify, each with `verificationError` set. Do not grant entitlements from those; pass them
   * to `finishTransaction({ transactionId, allowUnverified: true })` to clear them. Android has no
   * client-side unverified state, so the option does not change its results.
   *
   * @param options.includeUnverified Also return unfinished transactions StoreKit could not verify. Defaults to `false`. Since 8.9.7.
   * @since 8.9.0
   */
  getUnfinishedTransactions(options?: { includeUnverified?: boolean }): Promise<{ transactions: Transaction[] }>;

  /**
   * Consume an in-app purchase on Android.
   *
   * Consuming a purchase does two things:
   * 1. Acknowledges the purchase (so you don't need to call acknowledgePurchase separately)
   * 2. Removes ownership, allowing the user to buy the same product again
   *
   * Use this for consumable products like virtual currency, extra lives, or credits.
   *
   * **Important:** In Google Play Billing Library 8.x, consumed purchases can no longer
   * be queried via getPurchases(). Once consumed, the purchase is gone.
   *
   * Android only — iOS does not have a separate consume concept.
   * On iOS and web, this method rejects with an error.
   *
   * @param options - The purchase to consume
   * @param options.purchaseToken - The purchase token from the Transaction object
   * @returns {Promise<void>} Promise that resolves when the purchase is consumed
   * @throws Error if consumption fails, token is invalid, or called on iOS/web
   * @platform android
   * @since 8.2.0
   *
   * @example
   * ```typescript
   * const transaction = await NativePurchases.purchaseProduct({
   *   productIdentifier: 'coins_100',
   *   isConsumable: false,
   *   autoAcknowledgePurchases: false
   * });
   *
   * // Validate with your backend first
   * const isValid = await validateWithServer(transaction.purchaseToken);
   *
   * if (isValid) {
   *   // Grant the coins, then consume to allow re-purchase
   *   await NativePurchases.consumePurchase({
   *     purchaseToken: transaction.purchaseToken!
   *   });
   * }
   * ```
   */
  consumePurchase(options: { purchaseToken: string }): Promise<void>;

  /**
   * Get the user's current App Store / Google Play storefront — the country
   * their store account is registered to.
   *
   * iOS: reads StoreKit 2 `Storefront.current`. `countryCode` is ISO 3166-1
   * **alpha-3** (e.g. `"USA"`) and `storefrontId` is the Apple-defined
   * storefront identifier.
   * Android: reads Google Play Billing `getBillingConfigAsync()`. `countryCode`
   * is ISO 3166-1 **alpha-2** (e.g. `"US"`); `storefrontId` is omitted (Google
   * Play has no storefront-id concept).
   *
   * Contract note (future-major default candidate): `countryCode` is returned in
   * each store's native format and is intentionally NOT normalized across
   * platforms today (iOS alpha-3 vs Android alpha-2), to stay faithful to the
   * platform APIs. Normalizing both to a single scheme (e.g. ISO 3166-1 alpha-2)
   * is a candidate default change for the next Capacitor major, deferred so it
   * can be adopted deliberately rather than as a mid-major breaking change.
   *
   * Resolves a `countryCode` of `""` (it does not reject) when the storefront
   * can't be determined on either platform — e.g. apps distributed via iOS
   * alternative distribution, or Google Play billing being unavailable.
   *
   * Useful for region-dependent logic such as localized offers/pricing and
   * gating external-purchase entitlements, whose eligibility the platforms key
   * to the storefront country. Read it live rather than caching, since the user
   * can change their store region.
   *
   * @returns {Promise<{ countryCode: string; storefrontId?: string }>} the current storefront
   * @since 8.5.0
   *
   * @example
   * ```typescript
   * const { countryCode } = await NativePurchases.getStorefront();
   * if (countryCode === 'USA' || countryCode === 'US') {
   *   // show US-specific payment options
   * }
   * ```
   */
  getStorefront(): Promise<{ countryCode: string; storefrontId?: string }>;

  /**
   * Listen for purchase transaction updates outside an in-flight `purchaseProduct()` call.
   *
   * **iOS:** StoreKit Transaction.updates. Fires on app launch for unfinished transactions.
   *
   * **Android:** Google Play PurchasesUpdatedListener on a persistent billing connection while this
   * listener is registered, plus queryPurchasesAsync when the first listener is added and when the
   * app returns to the foreground. Pending purchases that complete later are reported here.
   *
   * When `autoFinishTransactions` is `true` (default), iOS finishes each verified transaction before
   * emitting; Android attempts to acknowledge each PURCHASED purchase before emitting (pending
   * purchases and failed acknowledgements are still emitted without acknowledgement). When `false`,
   * purchased `transactionUpdated` events include `needsFinish: true` when not yet acknowledged; call
   * `finishTransaction()` or `acknowledgePurchase()` after backend validation.
   */
  addListener(
    eventName: 'transactionUpdated',
    listenerFunc: (transaction: Transaction) => void,
  ): Promise<PluginListenerHandle>;
  /**
   * Listen for StoreKit transaction verification failures delivered by Apple's Transaction.updates.
   * Fires when the verification result is unverified.
   * iOS only.
   */
  addListener(
    eventName: 'transactionVerificationFailed',
    listenerFunc: (payload: TransactionVerificationFailedEvent) => void,
  ): Promise<PluginListenerHandle>;

  /** Remove all registered listeners */
  removeAllListeners(): Promise<void>;
}
