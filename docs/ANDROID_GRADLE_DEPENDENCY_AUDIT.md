# Android Gradle dependency recovery audit

## Scope and evidence

This inventory was generated from the JADX export of the supplied Medadock APK:
- Java/Kotlin imports under `app/src/main/java`
- custom view class names referenced by XML resources
- the decompiled AndroidManifest.xml
- SDK class packages present in the export

The APK's compiled DEX contains library code, but it does **not** preserve the original Gradle dependency declarations, Maven coordinates, exact versions, or dependency constraints. Package-to-artifact mappings below identify likely artifacts, not verified original versions. Do not treat them as a ready-to-build dependency file.

## Direct library families identified

| Source package / class family | Likely Maven artifact | Evidence / use |
|---|---|---|
| `retrofit2.*` | `com.squareup.retrofit2:retrofit` | Retrofit API interface and Call/Response types |
| `retrofit2.converter.gson.*` | `com.squareup.retrofit2:converter-gson` | Gson response/request conversion |
| `okhttp3.*`, `okhttp3.logging.*` | `com.squareup.okhttp3:okhttp`, `logging-interceptor` | API transport and request interceptor |
| `com.google.gson.*` | `com.google.code.gson:gson` | JSON models and request bodies |
| `com.razorpay.*` | `com.razorpay:checkout` | Embedded SDK BuildConfig reports 1.6.10 |
| `com.bumptech.glide.*` | `com.github.bumptech.glide:glide` | Image loading |
| `io.reactivex.*` | `io.reactivex.rxjava2:rxjava` | RxJava 2 APIs |
| `org.reactivestreams.*` | `org.reactivestreams:reactive-streams` | RxJava stream interfaces |
| `com.google.firebase.auth.*` | Firebase Auth Android artifact | Phone authentication classes |
| `com.google.firebase.messaging.*` | Firebase Messaging Android artifact | Push notification classes |
| `com.google.firebase.analytics.*` | Firebase Analytics Android artifact | Analytics classes |
| `com.google.firebase.crashlytics.*` | Firebase Crashlytics Android artifact | Crash reporting classes |
| `com.google.android.material.*` | `com.google.android.material:material` | Material widgets |
| `com.facebook.shimmer.*` | `com.facebook.shimmer:shimmer` | Shimmer loading views |
| `com.akexorcist.roundcornerprogressbar.*` | RoundCornerProgressBar library | Custom progress view |
| `com.chaos.view.*` | PinView library | OTP PIN input |
| `com.daimajia.androidanimations.*`, `com.daimajia.easing.*` | AndroidViewAnimations / Easing libraries | UI animations |
| `com.tbuonomo.viewpagerdotsindicator.*` | ViewPagerDotsIndicator library | Pager indicator |
| `com.iarcuschin.simpleratingbar.*` | SimpleRatingBar library | Rating widget |
| `com.prongbang.appupdate.*` | AppUpdate library | In-app update flow |
| `com.stfalcon.smsverifycatcher.*` | SMSVerifyCatcher library | OTP SMS catcher |
| `id.zelory.compressor.*` | Compressor library | Image compression |
| `com.google.android.flexbox.*` | `com.google.android.flexbox:flexbox` | Flexbox layout |

## AndroidX families present

The export contains classes from these AndroidX families; some may be transitive dependencies rather than direct declarations:

- activity, appcompat, browser, cardview, collection, constraintlayout
- coordinatorlayout, core, cursoradapter, customview, drawerlayout
- dynamicanimation, exifinterface, fragment, interpolator, lifecycle
- loader, localbroadcastmanager, media, multidex, navigation
- paging, recyclerview, room, savedstate, slidingpanelayout
- sqlite, startup, tracing, transition, vectordrawable
- viewbinding, viewpager, viewpager2, window, work

The actual XML layouts and resource references must be used to decide which UI artifacts are direct dependencies. The DEX export includes transitive SDK internals and does not prove that every family was explicitly declared.

## Google Play / Firebase services

The export contains Google Play Services and Firebase component/runtime packages, including Auth, Messaging, Analytics and Crashlytics. A Firebase BOM and the precise direct Firebase modules should be recovered from the original project configuration if possible. The Firebase project configuration file and app IDs must match the user's intended Firebase project; do not invent or replace them.

## Why versions are not filled in

- JADX source and DEX class names do not reliably reveal Maven artifact versions.
- Some libraries are bundled transitively; adding every visible package as a direct dependency can cause duplicate classes or version conflicts.
- The existing Gradle export uses Android Gradle Plugin 8.10.1 but has an empty app dependency block.
- The APK is compiled against SDK 32, min SDK 21, target SDK 32. This does not identify the Gradle wrapper, JDK, Kotlin plugin, or dependency versions.

## Build environment status

The current working container has no `gradle` executable and no Android SDK platform/tools installed. Therefore a local Gradle build cannot be run here. A proper build attempt requires:
1. Original project/Gradle files or a verified dependency lock/version catalog from the original build.
2. JDK 17, a compatible Gradle wrapper, Android SDK platform/build-tools.
3. Matching Firebase configuration and any required signing configuration.
4. Apply the Razorpay source patch, then compile and resolve only compiler-reported missing dependencies against the original APK evidence.

## Recommended recovery order

1. Search the original Android Studio project, developer backup, CI artifacts, or old Git repository for `app/build.gradle`, `gradle/libs.versions.toml`, `gradle-wrapper.properties`, and lockfiles.
2. If unavailable, recover package versions from the original build artifacts/SBOM or APK Analyzer metadata where possible.
3. Add only verified dependencies and versions.
4. Build debug first; resolve compile errors without changing UI/resources.
5. Run test-mode Razorpay end-to-end before any production release.

**Status:** inventory completed; exact dependency versions not recoverable from the supplied JADX export alone; no Android build or APK has been produced.
