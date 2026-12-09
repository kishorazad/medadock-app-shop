# Original Medadock APK inspection notes

- APK: Medadock-07-01-2023.apk
- Package ID: com.medadock.app
- APK size: 12,884,048 bytes
- Archive entries: 1,470
- DEX files: classes.dex and classes2.dex
- Resource files under res/: 1,339
- The archive contains compiled resources, not the original editable Android Studio project.

## Confirmed technical indicators
- Retrofit and OkHttp networking classes/strings.
- Firebase components.
- Razorpay SDK classes.
- Room/SQLite-related classes were observed in an earlier inventory; this does not establish the original production database schema.

## API and image URL strings found in the APK
- https://api.medadock.com/
- https://api.medadock.com/api/
- https://api.medadock.com/images/
- https://api.medadock.com/images/banner/app_banner/
- https://api.medadock.com/images/blog/blog_app/
- https://api.medadock.com/images/category/app_image/
- https://api.medadock.com/images/favicon/android-medadock-384x384.png
- https://api.medadock.com/images/health-concern/app/
- https://api.medadock.com/images/offers/offer_image/

## Recovered model and feature areas
Home banners and blogs, addresses and pincode checks, categories and filters, healthcare stores, registration/login, notifications, offers, orders, patients, payments/refunds, policies, prescriptions, medicine requests, search/products/cart, and wallet transactions.

## Important limitation
The APK is a reconstruction reference only. The exact API contract and full screen layouts have not yet been recovered. The original production database is not included. No rebuilt Android project or APK/AAB has been produced yet.
