# Original Medadock API compatibility inventory

Source: decompiled `com.medadock.app.controller.api.ApiService` interface from the supplied January 2023 APK. Base URL in that APK: `https://api.medadock.com/api/`.

This file records the original Retrofit paths and HTTP methods. It is a compatibility checklist, not a claim that every route is implemented or that request/response JSON has been fully recovered.

## Identity and account
| Method | Original path |
|---|---|
| POST | `user-login` |
| POST | `user-register` |
| POST | `forgot-password` |
| PUT | `reset-password` |
| PUT | `change-password` |
| PUT | `update-profile` |
| POST | `user-setting` |
| GET | `user-logout` |

## Catalogue, search and discovery
| Method | Original path |
|---|---|
| GET | `products` |
| GET | `get-product` (query map) |
| GET | `getproductslug/{slug}` |
| GET | `get-offer-product` |
| GET | `get-category` |
| GET | `get-category?is_featured=1` |
| GET | `otc-categories` |
| GET | `offers` |
| GET | `offers-category` |
| GET | `categorywise-data` |
| POST | `get-search-name` |
| POST | `get-filter-products` |
| POST | `post-filter` |
| POST | `brand-filter` |
| POST | `brand-search` |
| GET | `get-health-concern` |
| GET | `get-one-healthcare` |
| GET | `get-one-home` |

## Home banners, blogs and static pages
| Method | Original path |
|---|---|
| GET | `banner/home-top-left/10` |
| GET | `banner/home-discount/7` |
| GET | `banner/home-middle-bottom/7` |
| GET | `blog-listing` |
| GET | `blog-slug-list/{slug}` |
| GET | `get-blog-by-category/{slug}` |
| GET | `page-slug/about-us` |
| GET | `page-slug/cancellation-returns-and-refund-policy` |
| GET | `page-slug/content-structural-policy` |
| GET | `page-slug/customer-support-policy` |
| GET | `page-slug/ip-policy` |
| GET | `page-slug/privacy-policy` |
| GET | `page-slug/return-policy` |
| GET | `page-slug/terms-and-conditions` |

## Cart, wishlist, addresses and patients
| Method | Original path |
|---|---|
| GET, POST | `cart-manage` |
| GET, POST, PUT | `address_user` |
| POST | `delete-address` |
| PUT | `default-address` |
| GET, POST, PUT | `patient` |
| GET, POST, PUT | `wishlist` |

## Orders, payment and refund
| Method | Original path |
|---|---|
| GET, POST, PUT | `sales_order` |
| GET | `sales_order/{id}` |
| GET | `get-user-sales-order` |
| GET | `get-user-sales-order?limit=200&page=0` |
| GET | `cancel-order` |
| POST | `return-order/{id}` |
| GET | `return-reason` |
| POST | `reorder` |
| GET | `pdf/{orderId}` |
| GET | `service-pdf/{orderId}` |
| PUT | `update-payment` |
| GET | `is-used-payment-gateway/1` |
| GET | `get-manage-refund` |
| PUT | `manage-refund` |
| GET | `get-wallet-trans` |

## Prescriptions, help, notifications and other
| Method | Original path |
|---|---|
| GET | `prescription` |
| POST multipart | `upload-prescription` |
| POST multipart | `guest-prescription` |
| GET | `check-pincode/{pincode}` |
| GET | `help-categories` |
| GET | `help-list-by-category/{search}` |
| POST | `insert-question-raise` |
| GET | `question-raise` |
| POST | `insert-request-medicine` |
| GET | `request-medicine` |
| GET | `all-notification-list` |

## Current new-backend coverage (starter, not yet APK-compatible)
- Implemented new-style routes: `/api/auth/register`, `/api/auth/login`, `/api/categories`, `/api/products`, `/api/products/:id`, `/api/addresses`, `/api/cart`, `/api/orders`, `/api/prescriptions`, `/api/health`.
- The new API currently uses a different route style and JSON shape. Do not change the Android app's base URL until a compatibility adapter has been implemented and tested.
- Before implementing each legacy endpoint, inspect the corresponding decompiled response model and the screen's request-building code. Preserve field names and response nesting expected by Gson.
- Keep the original APK's UI/resources unchanged. The intended Android change is limited to the API base URL/build configuration and any strictly necessary network integration.
- Payment, OTP, prescription binary storage, serviceability and order placement must not be represented as working until real provider integrations and end-to-end tests exist.


## Pincode lookup compatibility

The original Android client calls `GET /api/check-pincode/{pincode}` and expects
`status`, `title`, `message`, and a `data` object containing postal fields
such as `area`, `pincode`, `districtname`, and `statename`.

The new backend implements this response using `pincode_directory`. It does not
invent postal records or delivery coverage: the table must be populated from a
trusted, authorized postal/serviceability dataset. Until a matching active record
exists, the endpoint returns status `0` and the saved address remains
`is_available: "0"`. A postal lookup alone must not be treated as a delivery
promise unless the imported dataset explicitly represents Medadock's serviceable
areas.


## Legacy checkout / order placement

- `POST /api/sales_order` is authenticated and accepts the Android payload's
  `address`, `order_items`, `payment_mode`, `payment_detail`, and
  `prescription_required` fields. JSON-string fields are parsed server-side.
- Product IDs must be UUIDs from this new catalogue. Prices, line totals, stock,
  and payable total are recalculated from the database; client-supplied amounts,
  coupon discounts, savings, shipping amounts, and payment flags are not trusted.
- The selected address must belong to the signed-in user and have
  `is_available=true`. A postal PIN alone is insufficient: an operator must
  explicitly set `pincode_directory.is_serviceable=true` for the PIN.
- Prescription-required catalogue items require at least one HTTPS prescription
  image URL. Uploaded prescription media storage and clinical review are not
  implemented by this endpoint; URLs must be supplied by a trusted upload flow.
- The route refuses any client-asserted paid/Razorpay payment because the server
  does not yet verify Razorpay signatures or webhooks. COD is also disabled by
  default and requires the operator to set `MEDADOCK_COD_ENABLED=true` only
  after COD operations are configured.
- Until a verified payment provider or deliberately enabled COD workflow exists,
  checkout returns a non-success response and does not create an order. Never
  interpret a client payment ID as proof of payment.


## Order history and details

- `GET /api/get-user-sales-order` returns the authenticated user's order list in
  the Android envelope: `status`, `title`, `message`, `total_count`,
  `data`, and `items`. It accepts optional `limit`, `page`, and
  `by_status` query parameters.
- `GET /api/sales_order/{id}` returns a single order using the Android
  `MakeOrderResponse` envelope with `data` and `items`.
- Both endpoints scope records to the authenticated user; another user's order
  ID is not returned.
- Payment state is read from the server's order record. Client-side status or
  payment flags do not change the saved order.


## Razorpay server integration (not enabled yet)

- `POST /api/payments/razorpay/create-order` creates a Razorpay order only for
  an authenticated user's unpaid internal order whose `payment_mode` is
  `razorpay`. It uses the server-side payable amount and stores the provider
  order in `payment_attempts`.
- `POST /api/payments/razorpay/verify` checks the Razorpay checkout HMAC
  signature. A valid checkout signature is recorded as authorized, not captured;
  it does not mark the internal order paid.
- `POST /api/payments/razorpay/webhook` verifies the raw-body webhook signature.
  Only a valid `payment.captured` or `order.paid` event marks the internal
  order paid/confirmed. Failed events are recorded without overwriting captured
  attempts.
- Required Render environment variables: `RAZORPAY_KEY_ID`,
  `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`. Set these privately
  in Render only after creating the Razorpay account and webhook. Never commit
  their values.
- The legacy `sales_order` route still does not create online Razorpay orders;
  it refuses non-COD checkout. A dedicated unpaid/draft checkout flow and
  payment-failure stock release are still required before enabling online
  payments end-to-end.


### Pending Razorpay checkout sequence

When the Razorpay gateway variables are configured, the legacy `POST /api/sales_order`
accepts an unpaid Razorpay order (it still rejects client claims that payment has
already succeeded). It returns the internal order ID with status `payment_pending`.
The Android client must then call `POST /api/payments/razorpay/create-order` with
that internal `order_id`, open Razorpay Checkout using the returned public
`key_id`, gateway `order_id`, `amount`, and `currency`, and send the three
Razorpay callback fields to `POST /api/payments/razorpay/verify`.

The order reserves stock while payment is pending. A verified failure webhook
releases that stock once and changes the order to `payment_failed`; a later
capture for that already-failed attempt is sent to `payment_review` and is not
automatically marked paid. New payment attempts are blocked for that failed
order. These safeguards still need integration testing with a Razorpay test
account and controlled webhook events before production use.
