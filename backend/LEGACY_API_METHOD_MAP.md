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
