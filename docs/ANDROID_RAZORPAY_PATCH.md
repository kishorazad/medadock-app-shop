# Android Razorpay integration patch (preserve existing UI)

## Why this patch is required

The reconstructed APK's `OrderPaymentSelectionActivity` currently implements
`PaymentResultListener`. Its success callback receives only
`razorpayPaymentId`, and the checkout options do not include a server-created
Razorpay `order_id`. That is insufficient for the new backend's secure payment
verification.

The existing activity, payment selection screen, labels, colors, and navigation
should remain unchanged. Change only the payment API sequence and callback data.

## Required flow

1. Keep the existing `POST /api/sales_order` request shape and send the selected
   payment mode as Razorpay. The backend creates an internal order with status
   `payment_pending`; it does not mark it paid.
2. Read the internal order UUID from the response's `data.id` (or `items.id`).
3. Call authenticated `POST /api/payments/razorpay/create-order` with JSON
   `{"order_id":"<internal-order-uuid>"}`.
4. The response provides `key_id`, Razorpay `order_id`, `amount` (paise),
   and `currency`. Use those exact values in Checkout. Do not calculate the
   gateway amount on Android.
5. Change the activity listener from `PaymentResultListener` to
   `PaymentResultWithDataListener`. On success, collect
   `paymentData.getOrderId()`, `paymentData.getPaymentId()`, and
   `paymentData.getSignature()`.
6. Call authenticated `POST /api/payments/razorpay/verify` with
   `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature`.
7. Show a processing/pending message after signature verification. Do not show
   a final paid/success state until the backend's order details endpoint reports
   `payment_status=paid` after the verified Razorpay capture webhook.

## Android SDK callback shape

The Razorpay Android Standard SDK documents this listener shape:

```java
import com.razorpay.PaymentData;
import com.razorpay.PaymentResultWithDataListener;

public final class OrderPaymentSelectionActivity extends AppCompatActivity
        implements PaymentResultWithDataListener {

    @Override
    public void onPaymentSuccess(String paymentId, PaymentData paymentData) {
        String razorpayOrderId = paymentData.getOrderId();
        String razorpayPaymentId = paymentData.getPaymentId();
        String razorpaySignature = paymentData.getSignature();

        // Send all three values to POST /api/payments/razorpay/verify.
        // Do not call the old callPlaceOrderAPI(paymentId) success path.
    }

    @Override
    public void onPaymentError(int errorCode, String response) {
        // Keep the existing failure UI; do not create a paid order.
    }
}
```

Use the existing activity's Retrofit/API conventions for the two new requests.
The code above documents the callback data contract; it is not yet merged into
the JADX-exported Android project because that export has no Gradle dependency
list (`dependencies { // TODO: dependencies }`) and is not presently a
buildable original source project.

## Checkout options

Retain the existing name, description, image, INR currency, theme, and prefill.
Add the server-returned `order_id`; set `amount` from the server response in
paise; set the public `key_id` returned by the backend using
`Checkout.setKeyID(keyId)`. Do not put `RAZORPAY_KEY_SECRET` in Android.

## Server endpoints

- `POST /api/sales_order`: creates the unpaid internal order.
- `POST /api/payments/razorpay/create-order`: creates/returns the provider order.
- `POST /api/payments/razorpay/verify`: verifies the callback signature.
- `POST /api/payments/razorpay/webhook`: confirms capture and updates order state.

All authenticated endpoints require the existing Bearer access token. The webhook
uses the configured webhook secret and does not use the user's access token.

## Release gates

- Add the actual Retrofit methods and response models.
- Confirm the Razorpay SDK version supports `PaymentResultWithDataListener`.
- Restore the original app's complete Gradle dependencies before attempting a build.
- Test successful, failed, cancelled, duplicate webhook, amount mismatch, and
  late-capture cases with Razorpay test credentials.
- Do not enable live payments until those tests pass.

Official references:
- https://razorpay.com/docs/payments/payment-gateway/android-integration/standard/build-integration/
- https://razorpay.com/docs/payments/payment-gateway/android-integration/standard/
