# Medadock APK Retrofit method map

Source: supplied JADX decompilation of `com.medadock.app.controller.api.ApiService` from the January 2023 APK. This records what the Android client calls; it does not prove that the new API implements these routes or that the former server is still available.

## Account, profile and authentication

| HTTP | Path | Retrofit method | Response model |
|---|---|---|---|
| POST | `user-login` | `userLogin` | `LoginUserResponse` |
| POST | `user-register` | `registerUserLogin` | `RegisterUserResponse` |
| POST | `forgot-password` | `forgotPassword` | `RegisterUserResponse` |
| PUT | `reset-password` | `resetPassword` | `RegisterUserResponse` |
| PUT | `change-password` | `changePassword` | `RegisterUserResponse` |
| PUT | `update-profile` | `updateUserProfile` | `RegisterUserResponse` |
| POST | `user-setting` | `userSettings` | `LoginUserResponse` |
| GET | `user-logout` | `userLogout` | `RegisterUserResponse` |

## Products, search, categories and offers

| HTTP | Path | Retrofit method | Request / response |
|---|---|---|---|
| GET | `products` | `searchProduct` | Query map; `SearchItemResponse` |
| GET | `products` | `similarProducts` | `SearchItemResponse` |
| GET | `get-product` | `getAllProductByFilter` | Query map; `SearchItemResponse` |
| GET | `getproductslug/{slug}` | `getProductSlug` | `SingleProductResponse` |
| GET | `get-offer-product` | `getAllProduct` | `offer_type, limit, page, sort, order`; `SearchItemResponse` |
| POST | `get-search-name` | `getSearchProduct` | JSON; `SearchbyNameResponse` |
| POST | `get-filter-products` | `getFilterProductsList` | JSON; `SearchItemResponse` |
| POST | `post-filter` | `getFilterData` | JSON; `FilterResponse` |
| POST | `brand-filter` | `getBrandData` | JSON; `FilterResponse` |
| POST | `brand-search` | `getBrandSearch` | String map; `FilterResponse` |
| GET | `get-category?is_featured=1` | `getOtcFeaturedCategories` | `MainCategoriesResponse` |
| GET | `get-category` | `getOtcMainCategories(parent_id)` | Optional `parent_id`; `MainCategoriesResponse` |
| GET | `otc-categories` | `getOtcMainCategories()` | `MainCategoriesResponse` |
| GET | `offers` | `getAllCategories` | `OffersListResponse` |
| GET | `offers-category` | `getOffersCategories` | `OffersCategoriesResponse` |
| GET | `categorywise-data` | `getOffersfromCategories` | `category_title`; `OffersListResponse` |
| GET | `get-health-concern` | `getHealthConcernList` | `HealthByConcernResponse` |
| GET | `get-one-healthcare` | `getHealthcareDataAPI` | `HealthCareDataListResponse` |

## Home, banners, blogs and policy pages

| HTTP | Path | Retrofit method | Response model |
|---|---|---|---|
| GET | `get-one-home` | `getHomeDataAPI` | `HomeDataListResponse` |
| GET | `banner/home-top-left/10` | `getHomeBannerList` | `HomebannerListResponse` |
| GET | `banner/home-discount/7` | `getDiscountBannerList` | `HomebannerListResponse` |
| GET | `banner/home-middle-bottom/7` | `getPaymentBannerList` | `HomebannerListResponse` |
| GET | `blog-listing` | `getBlogListAPI` | `limit, page`; `BlogListResponse` |
| GET | `blog-slug-list/{slug}` | `getBlogDesAPI` | `BlogListResponse` |
| GET | `get-blog-by-category/{slug}` | `getBlogListByCategoriesAPI` | `limit, page`; `BlogListResponse` |
| GET | `page-slug/about-us` | `getAboutUsUrl` | `PolicyResponse` |
| GET | `page-slug/cancellation-returns-and-refund-policy` | `getCancellationUrl` | `PolicyResponse` |
| GET | `page-slug/content-structural-policy` | `getContentStructuralUrl` | `PolicyResponse` |
| GET | `page-slug/customer-support-policy` | `getCustomerSupportUrl` | `PolicyResponse` |
| GET | `page-slug/ip-policy` | `getIpSupportUrl` | `PolicyResponse` |
| GET | `page-slug/privacy-policy` | `getPrivacyPolicyUrl` | `PolicyResponse` |
| GET | `page-slug/return-policy` | `getReturnPolicyUrl` | `PolicyResponse` |
| GET | `page-slug/terms-and-conditions` | `getTermsUrl` | `PolicyResponse` |

## Cart, addresses, patients and wishlist

| HTTP | Path | Retrofit method | Response model |
|---|---|---|---|
| GET | `cart-manage` | `getCartDetailsAPI` | `CartResponse` |
| POST | `cart-manage` | `cartUpdateAPI` | JSON; `CartResponse` |
| GET | `address_user` | `getUserAddress` | `UserAddressListResponse` |
| POST | `address_user` | `addUserAddress` | JSON; `RegisterUserResponse` |
| PUT | `address_user` | `updateUserAddress` | JSON; `RegisterUserResponse` |
| POST | `delete-address` | `deleteUserAddress` | JSON; `UserAddressListResponse` |
| PUT | `default-address` | `updateDefaultAddress` | JSON; `UserAddressListResponse` |
| GET | `patient` | `getPatientList` | `PatientListResponse` |
| POST | `patient` | `addPatientDetails` | JSON; `PatientListResponse` |
| PUT | `patient` | `updatePatientList` | JSON; `PatientListResponse` |
| GET | `wishlist` | `getWishList` | `limit, page`; `SearchItemResponse` |
| POST | `wishlist` | `insertWishList` | JSON; `SearchItemResponse` |
| PUT | `wishlist` | `deleteWishList` | JSON; `SearchItemResponse` |

## Orders, payments, invoices, refunds and ratings

| HTTP | Path | Retrofit method | Request / response |
|---|---|---|---|
| GET | `get-user-sales-order` | `getAllOrderListAPI` | `GetAllOrderListResponse` |
| GET | `get-user-sales-order?limit=200&page=0` | `getCompletedOrderListAPI` | `by_status`; `GetAllOrderListResponse` |
| GET | `sales_order/{id}` | `getOrderDetailsAPI` | `MakeOrderResponse` |
| POST | `sales_order` | `makeOrderAPI` | JSON; `MakeOrderResponse` |
| PUT | `sales_order` | `orderStatusUpdateAPI` | JSON; `MakeOrderResponse` |
| GET | `cancel-order` | `getOrderCancelReasonAPI()` | `OrderCancelResponse` |
| POST | `return-order/{id}` | overloaded `getOrderCancelReasonAPI(id)` | `OrderCancelResponse` |
| GET | `return-reason` | `getReturnReasonAPI` | `OrderReturnResponse` |
| POST | `reorder` | `getReorderCheck` | JSON; `ReOrderResponse` |
| GET | `pdf/{orderId}` | `getOrderInvoice` | `InvoiceResponse` |
| GET | `service-pdf/{orderId}` | `getServiceInvoice` | `InvoiceResponse` |
| GET | `is-used-payment-gateway/1` | `getPaymentGatwayList` | `PaymentGatWayResponse` |
| PUT | `update-payment` | `makePaymentAPI` | JSON; `MakeOrderResponse` |
| GET | `get-manage-refund` | `getRefundManageAPI` | `RefundResponse` |
| PUT | `manage-refund` | `updateRefundManageAPI` | JSON; `RefundResponse` |
| GET | `get-wallet-trans` | `getWalletTransactionAPI` | `WalletTransactionResponse` |
| POST | `Constants.rating (literal unresolved in supplied interface)` | `sendProductRating` | JSON; `ProductOrderRatingResponse` |

## Prescriptions, pincode, support and requests

| HTTP | Path | Retrofit method | Request / response |
|---|---|---|---|
| GET | `prescription` | `getPrescriptionList` | `GetPrescriptionResponse` |
| POST multipart | `upload-prescription` | `uploadPrescription` | Multipart attachment; `UploadPrescriptionResponse` |
| POST multipart | `guest-prescription` | `guestUploadPrescription` | Multipart attachment plus `json` map; `UploadPrescriptionResponse` |
| GET | `check-pincode/{pincode}` | `checkPincode` | `CheckPincodeResponse` |
| GET | `help-categories` | `getNeedHelpCategoriesList` | `NeedHelpCategoriesListResponse` |
| GET | `help-list-by-category/{search}` | `getNeedHelpList` | `NeedHelpCategoriesListResponse` |
| GET | `all-notification-list` | `getNotificationsList` | Query map; `NotificationResponse` |
| POST | `insert-question-raise` | `insertQuestionRaise` | JSON; `QuestionAndRequestMedicineListResponse` |
| GET | `question-raise` | `getQuestionRaiseList` | `limit, page`; `QuestionAndRequestMedicineListResponse` |
| POST | `insert-request-medicine` | `insertRequestMedicine` | JSON; `QuestionAndRequestMedicineListResponse` |
| GET | `request-medicine` | `getRequestMedicineList` | `limit, page`; `QuestionAndRequestMedicineListResponse` |

## Implementation cautions

- Base URL in the APK BuildConfig was `https://api.medadock.com/api/`; the new service must be used only after compatibility tests.
- All JSON request bodies above are `JsonObject` or string maps, but their field names and response JSON structures are not specified by this interface alone. Inspect the screen request-building code and each response model before implementing adapters.
- `Constants.rating` is a constant reference, not a literal endpoint in this source excerpt. Do not guess its value.
- Do not fake payment success, OTP delivery, prescription uploads, pincode serviceability, invoice generation, refunds, notifications or order placement. These need real provider/data integrations and end-to-end validation.
- Preserve the original Android UI/resources. Do not replace screens with a new web UI.


## Verified Android response-model fields and login request

The following was confirmed by reading the JADX Java files inside the supplied `Medadock-JADX-Export.zip`, not inferred from the endpoint names.

### Login request built by `LoginActivity`

`POST user-login` sends a JSON object with these exact keys:

- `contact_no`: phone number entered in the login screen.
- `password`: password entered by the user.
- `fcm_token`: saved Firebase Cloud Messaging token; the app may send null if none is stored.

The screen treats response `status == "1"` as successful. It then reads `user.is_otp_verified`; if that value is `"0"`, it opens the OTP verification screen and passes `contact_no`, `name`, `email`, and the entered password. Otherwise it stores login state, user name/email/contact number, `access_token`, user `id`, help contact number and order contact number, then continues to cart and location selection.

### Login response envelope

`LoginUserResponse` declares these Gson JSON fields:

| JSON key | Java field / type |
|---|---|
| `status` | String |
| `title` | String |
| `message` | String |
| `is_active` | String |
| `is_guest` | String |
| `order_contact_no` | String |
| `help_contact_no` | String |
| `guest_allow` | String |
| `user` | `User` object |
| `access_token` | String (via `Constants.accessToken`) |

Nested `user` fields confirmed from `User.java`:

- `id`, `name`, `email`, `contact_no`
- `is_active`, `is_guest`, `guest_allow`, `is_otp_verified`
- `added_date`, `register_date`

### Other response envelopes

| Model | Confirmed top-level JSON keys |
|---|---|
| `SearchItemResponse` | `data` (list of `SearchItems`), `items` (list of `SearchItems`), `total_count`, `message`, `status`, `title` |
| `SingleProductResponse` | `data` (one `SearchItems`), `items` (a `ProductMoreDetails` object), `message`, `status`, `title` |
| `HomeDataListResponse` | `items` (a `HomeMainData` object), `message`, `status`, `title` |

`HomeMainData` contains `banner`, `blog_list`, `brand-highlight`, `home`, `store-wise-product`, and `testimonial`. The HomeFragment checks `status == "1"`, then reads `items` as the home payload and builds the home screen from it.

### Critical integration constraints

- The original login flow explicitly depends on OTP verification state. Do not mark a new account as OTP-verified or issue a successful login token until a real OTP verification flow exists.
- The current new backend's login body is `{phone,password}` and response is `{token,user:{...}}`; this is not compatible with the original APK's `{contact_no,password,fcm_token}` request and `LoginUserResponse` envelope. A compatibility route must translate both directions and preserve the OTP branch.
- The current backend's product response `{items:[database rows]}` is not yet compatible with `SearchItemResponse`'s `data` and `items` arrays of `SearchItems` objects. Do not point the APK at it yet.
- Home screen data requires the nested `HomeMainData` structure listed above. The current backend has no home-content tables or route capable of returning that structure.
- These findings establish the Android client's parsing contract. They do not establish the old server's business rules or a complete response payload for every nested object.


## Verified registration and OTP flow from the original screens

### Registration request

`RegisterUserActivity` sends `POST user-register` with:

- `name`
- `contact_no`
- `email`
- `password`
- `send_otp: "1"`

When the response has `status: "1"`, the app opens `OtpVerificationActivity` and passes the contact number, name, email, password, and response `otp` field.

### OTP verification mechanism

The APK uses Firebase Phone Authentication, not a server-only numeric OTP check:

1. It starts Firebase Phone Auth for `+91` plus the entered contact number, with a 60-second timeout.
2. Firebase returns a verification session; the app verifies the code using `PhoneAuthProvider.getCredential(...)`.
3. It signs in with the resulting Firebase credential.
4. Only after Firebase sign-in succeeds does it call `POST user-register` again, now with `send_otp: "0"` and the user's registration fields. For login verification, it sends the same registration endpoint with `send_otp: "0"`, password and FCM token.
5. The app then consumes `RegisterUserResponse` fields including `status`, `message`, `access_token`, `id`, `help_contact_no`, and `order_contact_no`.

### Security and implementation consequence

The new backend must not trust a client-provided `send_otp: "0"` flag by itself. A safe replacement needs server-side verification of a Firebase ID token (or another equivalent trusted proof) before marking a phone number verified or issuing the app's access token. No such Firebase Admin verification is currently configured in the new backend, and the present app API contract excerpt does not show an ID token being included in the JSON body. This is a blocking integration detail to resolve before enabling registration/login compatibility. Never return a fake OTP or mark an account verified just to make the screen advance.


## Additional verified catalogue and home-screen model fields

These fields were read from the original APK's Gson model classes in the JADX export. They describe the Android parser's expected JSON names; they do not imply that the new database already contains equivalent real pharmacy data.

### Product item: `SearchItems`

The original product item model declares these JSON keys:

`added_date`, `address_of_the_manufacturer`, `ban`, `benefits_of_the_drug`, `brand_id`, `brands`, `cart_item`, `category`, `category_id`, `composition_of_the_drug`, `created_at`, `discount`, `id`, `images`, `introduction_of_the_drug`, `is_active`, `is_delete`, `is_express`, `is_image`, `is_paid`, `max_qty`, `molecular`, `molecular_id`, `mrp_of_the_drug`, `name_of_the_drug`, `manufacture_data`, `name_of_the_manufacturer_id`, `offer_price`, `otc_group_name`, `other_packaging`, `out_of_stock`, `packaging_of_the_drug`, `path`, `precaustion_warning`, `prescription_required`, `price`, `price_of_the_drug`, `product_code`, `product_id`, `qty`, `quick_link`, `sales_order_id`, `slug`, `storage`, `sub_category`, `sub_category_id`, `therapeutic_class_of_the_drug`, `therapeutic_sub_class`, `total_price`, `type`, `updated_at`, `variant_of_medicine`, and `varients`.

Several are nested objects or arrays (including `brands`, `category`, `images`, `molecular`, `manufacture_data`, `other_packaging`, `precaustion_warning`, `quick_link`, and `sub_category`). A flat SQL product row cannot simply be returned unchanged as a compatible item. Nested model classes and screen usage must be inspected before mapping those properties.

### Category response

`MainCategoriesResponse` declares:

- `category-banner`: list of home banner objects
- `items`: list of `MainCategoriesList`
- `message`, `status`, `title`
- `products-banners`: list of home banner objects

Each `MainCategoriesList` declares `added_date`, `app_image`, `banner_image`, `created_at`, `id`, `is_active`, `is_delete`, `name`, `parent_id`, `slug`, `subcategories`, and `updated_at`.

### Home response

`HomeMainData` declares:

- `banner`: `BannerData` object
- `blog_list`: list of `Blog`
- `brand-highlight`: list of `HealthcareStore`
- `home`: `Home` object
- `store-wise-product`: `StoreWiseProduct` object
- `testimonial`: list of `Testimonial`

The nested classes need their own verified field mapping before the app's HomeFragment can be fed safely. Returning empty arrays or placeholder banners may technically parse but would not restore the original home experience.

### Current implementation decision

The new API remains a starter backend, not an APK-compatible replacement. Product, category and home adapters should be added only after their nested model fields and actual screen usage are mapped, and only against real catalogue/content data. Authentication remains blocked until Firebase phone verification can be securely proven to the backend. Do not point the production APK at the new service yet.


## Verified nested Android model types (JADX source)

Further inspection confirmed the field types behind the product and home response keys:

### Product nested objects

- `brands`: array of objects with `brand_name`, `id`, `slug`.
- `category`: array of objects with `id`, `name`, `slug`.
- `molecular`: array of objects with `id`, `name`, `slug`.
- `manufacture_data`: array of objects with `id`, `manufacture_name`, `slug`.
- `other_packaging`: array of objects with `id`, `mrp_price`, `name_of_the_drug`, `packaging_of_the_drug`, `price`, `slug`.
- `precaustion_warning`: object with `alcohol_effects`, `breastfeeding_effects`, `driving_effects`, `kidney_effects`, `liver_effects`, `pregnancy_effects`.
- `quick_link`: object with `consumption_of_the_drug`, `drug_interaction`, `habit_formation_of_the_drug`, `how_the_drug_works`, `if_you_forget`, `ireaction_for_use`, `key_benefits`, `key_ingredients`, `safety_information`, `side_effects_of_the_drug`, `storage`, `uses_of_the_drug`.
- `sub_category`: array of objects with `id`, `name`, `slug`.
- `images`: array of strings.
- `cart_item` and `qty`: integer fields in the Java model.

### Home banner object

Each `BannerData` placement is an array of `HomeBanner` objects. A `HomeBanner` declares `added_date`, `app_banner`, `banner_for`, `banner_name`, `banner_type`, `banner_validity`, `discount_title`, `id`, `is_active`, `is_delete`, `redirect` (nested `Redirect` object), `redirect_url`, `speciality`, `sub_title`, `updated_at`, `updated_date`, and `web_banner`.

### Home and category nested structures

- `Home` contains arrays of `SearchItems` under `baby_trending`, `deal_of_day`, `deal_of_week`, `men_trending`, `special_products`, `trending_products`, and `women_trending`.
- `ProductMoreDetails` contains `frequently` and `similar`, each an array of `SearchItems`.
- `MainCategoriesList` contains `added_date`, `app_image`, `banner_image`, `created_at`, `id`, `is_active`, `is_delete`, `name`, `parent_id`, `slug`, `subcategories`, and `updated_at`. Each nested `Subcategory` has `added_date`, `banner_image`, `created_at`, `id`, `is_active`, `is_delete`, `name`, `parent_id`, `slug`, `subcategories` (a further nested list), and `updated_at`.
- `StoreWiseProduct` contains `healthcare-store`, `healthcare-brand-store`, `home-brand-store`, `home-store`, and `special-man-story`. Each is a `HealthcareStore` object with `data` (one `HomeBanner`), `id`, and `key`.
- `Blog` declares `added_date`, `blog_app`, `blog_categories`, `blog_category_id`, `blog_web`, `category`, `created_at`, `description`, `excert`, `id`, `is_active`, `is_delete`, `keywords`, `page_description`, `page_title`, `slug`, `title`, `updated_at`, and `updated_date`.
- `Testimonial` declares `company_name`, `created_at`, `description`, `id`, `is_active`, `is_delete`, `name`, and `updated_at`.

This mapping was extracted from the original Java model declarations. It is not a claim that the new backend has populated content for these structures.


## Exact catalogue and home Retrofit signatures (verified from ApiService.java)

These signatures confirm HTTP methods, fixed paths and query parameter names. They do not reveal the full query-map keys created by each screen; those still need to be inspected in the calling Activities/Fragments before implementing filtering.

| Android operation | HTTP request | Android response model |
|---|---|---|
| Product search/list | `GET products` with a query map | `SearchItemResponse` |
| Similar products | `GET products` | `SearchItemResponse` |
| Product detail by slug | `GET getproductslug/{slug}` | `SingleProductResponse` |
| Product filter list | `GET get-product` with a query map | `SearchItemResponse` |
| Offer products | `GET get-offer-product?offer_type=&limit=&page=&sort=&order=` | `SearchItemResponse` |
| Search suggestions | `POST get-search-name` with JSON | `SearchbyNameResponse` |
| Filtered products | `POST get-filter-products` with JSON | `SearchItemResponse` |
| Main categories | `GET get-category` (optional `parent_id`) | `MainCategoriesResponse` |
| Featured categories | `GET get-category?is_featured=1` | `MainCategoriesResponse` |
| OTC categories | `GET otc-categories` | `MainCategoriesResponse` |
| Home content | `GET get-one-home` | `HomeDataListResponse` |
| Home top-left banners | `GET banner/home-top-left/10` | `HomebannerListResponse` |
| Discount banners | `GET banner/home-discount/7` | `HomebannerListResponse` |
| Middle-bottom banners | `GET banner/home-middle-bottom/7` | `HomebannerListResponse` |
| Healthcare content | `GET get-one-healthcare` | `HealthCareDataListResponse` |

### Home model nullability/defaults

The Kotlin data class `HomeMainData` has six non-null constructor properties: `banner`, `home`, `testimonial`, `store-wise-product`, `brand-highlight`, and `blog_list`. Its generated no-argument constructor supplies empty/default nested objects and lists. For compatibility, the API adapter should return correctly typed empty structures when a section has no content, rather than omitting required keys or returning unrelated flat rows.

### What remains to verify before writing catalogue adapters

- Exact query-map keys and values generated by product listing, similar-products, search and filters.
- Exact Gson field names and required nested structure for the category response and banner response.
- Which product fields are actually read by each screen, not just declared by the broad shared `SearchItems` model.
- Actual source catalogue data and image URLs. The current ten-row seed catalogue is illustrative only and must not be presented as real Medadock inventory.

No production API behavior has been inferred from these Retrofit signatures.


## Verified product-category listing query parameters

Inspected `ProductCategoriesListActivity.callSearchedItemsAPI()` and the original `Constants.java` declarations.

The app sends `GET get-product` with these keys:

- `limit`: fixed value `15`
- `page`: current page number converted to a string
- `category_id`: included when a valid category ID exists
- `sub_category_id`: included when valid
- `sub_category_first_id`: included when valid
- `sub_category_second_id`: included when valid
- `sort`: included when a valid sort selection exists
- One additional dynamic key: the Activity's `key` value, with `id` as its value, when both are valid. The exact key depends on how the Activity was opened, so the adapter must accept the dynamic filter key rather than hard-code it.

Verified literal values from `Constants.java`:

- `category_id`, `sub_category_id`, `sub_category_first_id`, `sub_category_second_id`, `limit`, `page`, `sort`
- Sort values include `high-price` and `low-price`; other sort choices must be confirmed from the UI code before implementing them.
- The brand filter screen separately sends `brands_name`, `_id`, `limit`, and `page` to its brand-search request.

These parameters are now confirmed from the calling Android screen. They should be preserved by the new compatibility route. The query values are strings in this client implementation.


## Verified search and product-detail screen contracts

Inspected the original `SearchActivity`, `ProductCategoriesListActivity`, `ProductDescriptionActivity`, and `ProductOtcDescriptionActivity` source.

### Search suggestions request

`POST get-search-name` JSON body is exactly:

```json
{
  "limit": "15",
  "page": "0",
  "search": "<text entered by the user>"
}
```

The app reads:
- top-level `status`, expecting string `"1"` for success;
- nested `search_by_name.product`, an array of `SearchItems`;
- top-level `message` when there are no matching products.

If the product array is empty, the search screen displays its no-results state. It does not treat an arbitrary flat `items` array as the suggestion list.

### Product category list

The screen calls `GET get-product` with:
- `limit="15"`
- `page=<current page as string>`
- optional `category_id`, `sub_category_id`, `sub_category_first_id`, `sub_category_second_id`
- optional dynamic `<key>=<id>`
- optional `sort`

The response must have `status="1"`, a positive `total_count`, and the product list in the `items` field expected by the model's `getSearchItems()` accessor. The source uses `getItems()` for a non-null check and `getSearchItems()` to populate the screen; both accessors map to model fields in the decompiled class, so preserve both JSON aliases until the Gson annotations are checked.

### Product detail by slug

Both standard medicine details and OTC product details call:

`GET getproductslug/{slug}`

On `status="1"`, the app reads:
- the main product from `data` through `SingleProductResponse.getSearchItems()`;
- `items` through `getMoreDetails()`;
- `items.similar` through `getSimilarItems()`;
- `items.frequently` through `getFrequentlyItems()`.

The detail screen hides the similar-products or frequently-bought section when its corresponding list is empty. A compatibility response therefore needs a single product object plus a `moreDetails` object with both lists; the actual Gson serialized keys are the model annotations and should be checked before writing the adapter.

### Important distinction

The search suggestion response uses `search_by_name.product`; the product listing response uses the `SearchItemResponse` product-list accessors; and product detail uses a single product plus related-product lists. These are three different response shapes and should not be collapsed into one generic `{items: rows}` response.


## Gson JSON keys confirmed directly from response model annotations

This section supersedes any earlier prose that described these fields without checking the actual `@SerializedName` annotations.

### Search suggestions envelope

`SearchbyNameResponse` maps:
- `message` → message
- `items` → `SearchByName` object
- `status` → status
- `title` → title

The nested `SearchByName` model maps `product` to an array of `SearchItems`. Therefore the exact response path is **`items.product`**, not `search_by_name.product`.

### Product list envelope

`SearchItemResponse` maps:
- `data` → first array of `SearchItems`
- `items` → second array of `SearchItems`
- `total_count` → integer
- `status`, `title`, `message` → strings

The Kotlin accessors are `getItems()` for the JSON `data` field and `getSearchItems()` for JSON `items`. The category-list screen reads `getSearchItems()` to populate the product list. Keep both aliases populated consistently for compatibility.

### Product detail envelope

`SingleProductResponse` maps:
- `data` → one `SearchItems` product
- `items` → `ProductMoreDetails`
- `status`, `title`, `message` → strings

`ProductMoreDetails` maps:
- `frequently` → array of `SearchItems`
- `similar` → array of `SearchItems`

### Category response envelope

`MainCategoriesResponse` maps:
- `items` → array of `MainCategoriesList`
- `category-banner` → array of `HomeBanner`
- `products-banners` → array of `HomeBanner`
- `status`, `title`, `message` → strings

### Correction to previous search-screen note

The previous note's phrase `search_by_name.product` was inaccurate. The verified Gson annotations establish `items.product`. The response must use this exact key nesting for the original app's Gson parser.


## Product detail screen fields read by the original Android UI

Inspected `ProductDescriptionActivity` and its shared `SearchItems` model. The product-detail screen directly reads these fields from the main `data` product object:

- Identity/display: `name_of_the_drug`, `slug`, `images`, `product_code`
- Price/pack: `mrp_of_the_drug`, `price_of_the_drug`, `packaging_of_the_drug`, `other_packaging`
- Availability/order constraints: `out_of_stock`, `max_qty`, `prescription_required`, `is_express`
- Manufacturer/category/composition: `manufacture_data` (mapped to manufacturer list), `category`, `composition_of_the_drug`
- Descriptive content: `introduction_of_the_drug`, `benefits_of_the_drug`, `quick_link`, `precaustion_warning`

The activity uses the first entry of `images` for the primary product image, checks `out_of_stock == "1"` for unavailable products, and compares `prescription_required` with the literal `"Prescription is Required"` to show the prescription prompt. It reads manufacturer entries, other packaging variants, medicine composition and category information. It also renders multiple sections from `quick_link`, including uses, side effects, how the medicine works, storage, missed-dose guidance, habit formation, consumption guidance and drug interactions.

The activity uses `mrp_of_the_drug` and `price_of_the_drug` for displayed pricing and `packaging_of_the_drug` for the pack label. Preserve these original string-valued JSON fields; do not substitute the new starter schema's numeric `mrp` and `selling_price` keys without a mapper.

### Detail-screen related data

The response's `items` object must provide `frequently` and `similar` arrays for the respective product rails. The main product's `other_packaging` list supplies the packaging/variant selector. These are separate from the top-level main product.

### Data integrity caution

The starter database currently has only ten illustrative sample products and no real images or validated pharmacy catalogue. The adapter must not manufacture medicine descriptions, safety warnings, manufacturer claims, prices, stock availability or prescription classifications. Missing clinical/product facts should remain unavailable until imported from an authoritative catalogue source and reviewed.


## Verified address and checkout request payloads from original Android screens

### Add/update address

Inspected `AddUpdateAddressActivity.callAddUpdateAddressAPI()`. Both create and update send a JSON object to `POST address_user` or `PUT address_user` respectively.

Exact JSON keys built by the screen:

- `id`: included for update only.
- `bill_to`: recipient name.
- `mobile_no`: contact number.
- `flat_building_no`: house/flat/building.
- `street_name`: street.
- `state`, `city`, `city_area`, `districtname`: values resolved from the entered pincode.
- `pincode`.
- `address_type`: `Home`, `Office`, or `other`.
- `other_name`: included for the `other` address type.

The screen wraps an address object in a local JSON array but passes the single JSON object to the Retrofit method. The backend should accept the object shape.

### Place order

Inspected `OrderPaymentSelectionActivity.callPlaceOrderAPI()`. It sends `POST sales_order` with these exact top-level keys:

- `total_items`
- `total_amount`
- `payment_mode`
- `offer_code`
- `saving_total`
- `payable_price`
- `shipping_type`
- `shipping_amount`
- `coupon_discount`
- `by_consultation`
- `prescription_required`
- `is_prescription`
- `order_items`
- `address`
- `payment_detail`
- `is_paid` (added when a payment ID is supplied)
- `delivery_charge` (added when the saved delivery charge is valid)
- `additional_note`
- `status`

Important nested values are serialized JSON strings, not JSON arrays/objects:
- `order_items` is a JSON string containing an array of objects with `id`, `mrp_of_the_drug`, `price_of_the_drug`, `selQty`, `cart_item`, and `totalPrice`.
- `prescription_required` is a JSON string containing an array of prescription objects with `img`, `from`, `images`, and `prescription_id`; when none are present it is the string `"[]"`.
- `payment_detail` is a JSON string containing `razorpay_payment_id` and `status_code` when an online payment ID exists; otherwise the string `"{}"`.
- `status` is a JSON string containing an array with the pending status and a timestamp.

Other verified behavior:
- `payment_mode` is the selected gateway's `gateway_name`.
- `is_prescription` is `"Yes"` or `"No"`.
- `by_consultation` is `"yes"` or `"No"` depending on the saved consultation selection.
- `is_paid` is set to `"1"` only when the client supplies a payment ID.
- The client calculates line totals from the product's current `price_of_the_drug` and quantity, but the server must independently re-price from trusted database records. Never trust client-supplied totals, discounts, payment status, or order status.

### Cart request still requires a separate source trace

The cart screen delegates initial cart loading to `Utility.getCartDetails(...)` and cart mutations through its adapter/callback path. This activity excerpt alone does not establish the exact `cart-manage` request body. Do not implement that route from guesswork; inspect the utility and adapter methods first.

### Payment safety

The payment-selection screen integrates Razorpay. A client callback or a submitted `razorpay_payment_id` is not sufficient proof of payment. The new backend must verify payment authenticity server-side using the provider's supported signature/webhook flow before marking an order paid or confirming fulfillment. No live payment provider credentials or verification setup are currently confirmed for the new service.


## Verified cart API contract from Utility.kt and Gson models

Inspected the original `Utility.callCartManageAPI()`, `Utility.getCartDetails()`, `CartItems`, and `CartResponse`.

### Update cart request

`POST cart-manage` sends exactly three JSON properties:

- `cart_items`: a JSON-serialized string containing the complete current array of `SearchItems` cart products. An empty cart is sent as the string `"[]"`.
- `total_items`: total quantity across all cart products, sent as a string.
- `total_amount`: client-calculated sum of `price_of_the_drug × cartItems`, sent as a string.

The app's local cart update logic identifies an existing product by matching either product `id` or `slug`; it updates the quantity or removes the item when quantity becomes zero. It then sends the entire cart snapshot, not an individual add/remove command.

**Security:** the server must treat client `total_items`, `total_amount`, product prices and product fields as untrusted. Resolve product IDs against the server catalogue, validate quantities and stock, and calculate totals from trusted server-side prices. Do not accept client-supplied product descriptions or prices as authoritative.

### Get cart response

`GET cart-manage` returns the following Gson envelope:

- `status`: string; success is `"1"`.
- `title`: string.
- `message`: string.
- `items`: one `CartItems` object.
- `cart_trending_products`: array of `SearchItems`.
- `cart_last_minute_buys`: array of `SearchItems`.

The nested `items` object (`CartItems`) maps:

- `cart_items`: array of `SearchItems` (the current cart product list).
- `total_items`: integer.
- `total_amount`: number.
- `delivery_charge`: string.
- `additional_note`: string.
- `id`, `user_id`, `added_date`, `is_active`, `is_delete`, `updated_at`, `created_at`, `updated_date`.

The Android utility stores the cart product list, total quantity, additional note and delivery charge locally. The cart screen also consumes the two recommendation arrays.

### Implementation implications

- Preserve the legacy request's JSON-string encoding for `cart_items` in the compatibility endpoint.
- Return the nested response under `items`, not a top-level `items: []` list.
- Return empty arrays for `cart_trending_products` and `cart_last_minute_buys` until genuine recommendation data exists.
- Return a complete `items` cart object even when the cart is empty, with an empty `cart_items` array and zero totals.
- The current starter backend's `/api/cart` and `/api/cart/items` routes do not implement this legacy contract. Do not point the original APK at them yet.


## Cart adapter and quantity controls: further source verification

Inspected `CartProductAdapter`, `CartActivity.addCartValue()`, and the `Utility.getCartDetails()` response handler.

### Confirmed JSON response names (Gson annotations)

- Cart container is top-level **`items`**, deserialized as a single `CartItems` object (not a list).
- Cart product list is nested at `items.cart_items`.
- Quantity and amount are nested at `items.total_items` and `items.total_amount`.
- Delivery charge and note are nested at `items.delivery_charge` and `items.additional_note`.
- Recommendation arrays are top-level `cart_trending_products` and `cart_last_minute_buys`.
- Envelope also contains `status`, `title`, and `message`.

This confirms the response shape already described above; the exact Gson annotation for the cart container is `items`.

### Adapter quantity behavior

- The cart adapter increments and decrements a product using its current `cart_items` quantity.
- Decrementing a product from quantity 1 prompts the user to confirm removal rather than silently making the quantity zero.
- Increment is blocked when the next quantity would exceed the product's `max_qty`.
- The adapter delegates quantity changes to `CartActivity.addCartValue()`, which calls `Utility.updateCartItems(...)`; the utility updates the local cart snapshot and sends the full cart through `POST cart-manage`.
- The adapter opens product details using the product `slug`.

### Utility cart response handling

After a successful `GET cart-manage`, the app:
- stores `items.cart_items` in local preferences (or clears the saved list if empty);
- stores `items.total_items`;
- stores `items.additional_note` and `items.delivery_charge`;
- for the cart screen, stores the two recommendation arrays under separate local preference keys;
- updates the cart badge through the `CartUpdate` callback.

### API implementation requirements

- Keep the cart as one per authenticated user; never share carts between accounts.
- Validate product ID, active status, stock and `max_qty` on every update.
- Treat a confirmed removal as quantity zero / item removal in the server's normalized cart representation.
- Recalculate line totals and cart totals from current database prices inside a transaction.
- Return the exact nested legacy envelope described above.
- Do not implement recommendations using arbitrary unrelated catalogue rows; return empty arrays until a real recommendation rule/data source exists.

No production cart route has been modified yet. These are verified client requirements, not proof that the new API supports them.


## Address response model: exact Gson keys verified

Inspected `UserAddress.java` and `UserAddressListResponse.java` in the original JADX export.

### Address list envelope

`UserAddressListResponse` uses:
- `status`
- `title`
- `message`
- `total_count`
- `items`: array of `UserAddress`

### UserAddress JSON properties

The original app's Gson model expects these keys:

- `_id`
- `user_id`
- `bill_to`
- `mobile_no`
- `flat_building_no`
- `street_name`
- `country`
- `state`
- `city`
- `city_area`
- `districtname`
- `pincode`
- `address_type`
- `other_name`
- `added_date`
- `is_active`
- `is_available`
- `is_default`
- `is_delete`

The default selection used by the adapter is a separate local Boolean property and is not a serialized address field. The server response must include the string-valued `is_default` field as expected by Gson.

### Address serviceability behavior

The original address selector checks `is_available == "1"` before allowing the address to be selected as the delivery location. The pincode check endpoint is `GET check-pincode/{pincode}`; its response model is `CheckPincodeResponse`. Do not set every address to available without a real pincode/serviceability source. Until that integration exists, return an unavailable/unknown serviceability state and prevent checkout from claiming delivery is supported.

### New backend mapping still pending

The starter `addresses` table has recipient, phone, address lines, city, state, pincode and default flag, but not all legacy fields (`country`, `city_area`, `districtname`, `address_type`, `other_name`, serviceability). Do not silently discard these fields in an Android compatibility adapter. Extend the new schema with appropriate nullable columns and migrations before implementing the legacy `address_user` endpoints.
