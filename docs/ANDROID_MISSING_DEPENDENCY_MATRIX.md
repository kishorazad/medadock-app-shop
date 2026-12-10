# Android source import audit — unresolved Gradle libraries

Static audit of the cleaned 349-file `com.medadock.app` Java source tree from the supplied APK/JADX export. This is source inspection only; no Gradle compile was run.

## Confirmed direct source imports that need artifacts

| Import family | Used by source | Required artifact family | Version status |
|---|---|---|---|
| `retrofit2.*` | ApiService, App/API setup and callbacks | Retrofit + converter-gson | Exact version not recovered |
| `okhttp3.*`, `okhttp3.logging.*` | API client/interceptors | OkHttp + logging-interceptor | Exact version not recovered |
| `com.google.gson.*` | API request/response models | Gson | Exact version not recovered |
| `com.bumptech.glide.*` | Images | Glide (+ compiler/annotation processor if used) | Exact version not recovered |
| `kotlin.*` | Many decompiled Kotlin-origin classes | Kotlin stdlib | Exact version not recovered from the scanned APK META-INF version files |
| `com.facebook.shimmer.*` | Loading placeholders | Facebook Shimmer | Exact version not recovered |
| `com.chaos.view.*` | OTP PIN view | PinView | Exact version not recovered |
| `com.daimajia.androidanimations.*` | UI animation | AndroidViewAnimations + easing | Exact version not recovered |
| `com.tbuonomo.viewpagerdotsindicator.*` | Pager indicator | ViewPagerDotsIndicator | Exact version not recovered |
| `com.iarcuschin.simpleratingbar.*` | Rating widget | SimpleRatingBar | Exact version not recovered |
| `com.akexorcist.roundcornerprogressbar.*` | Progress view | RoundCornerProgressBar | Exact version not recovered |
| `com.stfalcon.smsverifycatcher.*` | OTP SMS helper | SMSVerifyCatcher | Exact version not recovered |
| `com.prongbang.appupdate.*` | App update flow | AppUpdate library | Exact version not recovered |
| `com.google.android.flexbox.*` | Layouts | Flexbox | Exact version not recovered |
| `com.google.android.material.*` | Material UI | Material Components | 1.5.0 recovered from APK metadata |
| `com.razorpay.*` | Payment flow | Razorpay Checkout | 1.6.10 recovered from SDK BuildConfig |
| `com.google.firebase.*` | Auth, messaging, analytics, crash reporting | Firebase Auth/Messaging/Analytics/Crashlytics | Packaged metadata versions recorded in dependency audit |

## Important source-tree findings

- The cleaned project has 349 Java files, all under `com/medadock/app`.
- The source imports Retrofit, OkHttp, Gson and Glide directly; these are mandatory compile dependencies, not optional runtime suggestions.
- The source uses Kotlin runtime types (`kotlin.jvm.internal.Intrinsics`, `kotlin.Metadata`, `kotlin.text.StringsKt`, `kotlin.Unit`, etc.) because the APK's app code originated in Kotlin and JADX emitted Java with Kotlin metadata. Kotlin stdlib must be present.
- Some AndroidX classes are generated view-binding classes or transitive dependencies. Use the recovered APK version metadata rather than declaring every AndroidX package independently.
- `ApiService.java` now contains the two Razorpay endpoints, and `OrderPaymentSelectionActivity.java` uses `PaymentResultWithDataListener` and forwards the three callback fields to signature verification. This is source-level inspection only, not proof of compilation or runtime correctness.

## Next dependency recovery inputs

The exact versions for the unresolved libraries cannot be safely inferred from class names alone. The remaining reliable sources would be the original Gradle dependency lockfile/version catalog, CI build scan/SBOM, developer build cache metadata, or a full APK dependency analysis that resolves Maven coordinates and versions. Do not invent version numbers or publish this candidate as a release build.

## Build environment check

At the time of this audit the working environment had Java 21, but no `gradle` executable, no `ANDROID_HOME`/`ANDROID_SDK_ROOT`, and no Android SDK platform/build-tools directories. A real build therefore cannot be executed in this environment without provisioning a compatible toolchain (AGP 7.1.2 / Gradle 7.2 / JDK 11 / Android SDK 32).
