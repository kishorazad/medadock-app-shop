# Android Gradle dependency recovery audit

## Scope and evidence

This inventory was generated from the JADX export of the supplied Medadock APK:
- Java/Kotlin imports under `app/src/main/java`
- custom view class names referenced by XML resources
- the decompiled AndroidManifest.xml
- SDK class packages present in the export

The APK's compiled DEX contains library code, but it does not preserve the complete original Gradle dependency declarations or constraints. However, its APK archive does preserve some version metadata under META-INF. Those exact metadata values are recorded below; they are not proof that every listed AndroidX module was a direct dependency. Package-to-artifact mappings for third-party libraries without version metadata remain candidates, not verified declarations.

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

## Versions recovered from APK metadata\n\nThe APK's `META-INF/com/android/build/gradle/app-metadata.properties` reports Android Gradle Plugin **7.1.2**. This is stronger evidence than the generated JADX export's root Gradle file, which currently says AGP 8.10.1 and should not be treated as the original build configuration. AGP 7.1.2 normally pairs with Gradle 7.2 and JDK 11; confirm against the original build if possible.\n\nThe APK's `META-INF/*.version` files report these library versions:\n\n- AndroidX Activity: activity 1.2.4; activity-ktx 1.2.3\n- AppCompat and appcompat-resources: 1.3.0\n- Core and core-ktx: 1.7.0\n- Fragment and fragment-ktx: 1.4.1\n- Lifecycle runtime, runtime-ktx, viewmodel, viewmodel-ktx, viewmodel-savedstate, livedata-core, livedata-core-ktx: 2.3.1; livedata: 2.1.0; lifecycle-service: 2.1.0\n- Navigation common/runtime/fragment/ui and their listed KTX variants: 2.4.1\n- RecyclerView: 1.2.0; ViewPager2: 1.0.0; ViewPager: 1.0.0\n- Room runtime: 2.2.5\n- Material Components: 1.5.0\n- Browser: 1.4.0; CardView: 1.0.0; ConstraintLayout family is present in DEX but no version file was found in this metadata listing\n- Work runtime and work-runtime-ktx: 2.7.1\n- Other recovered AndroidX versions include: arch core 2.1.0, coordinatorlayout 1.1.0, drawerlayout 1.1.1, exifinterface 1.0.0, localbroadcastmanager 1.0.0, media 1.0.0, slidingpanelayout 1.2.0, transition 1.4.1, window 1.0.0, and the other modules listed in the APK META-INF version files.\n- RxJava 2 metadata reports 2.1.0 in `META-INF/rxjava.properties`.\n- Razorpay SDK BuildConfig in the decompiled APK reports 1.6.10.\n\nThese are the versions packaged in this APK; where the APK has bundled multiple dependency variants or only a transitive runtime, do not blindly add every one as a direct Gradle dependency.\n\n## Why some versions are not filled in

- JADX source and DEX class names do not reliably reveal Maven artifact versions.
- Some libraries are bundled transitively; adding every visible package as a direct dependency can cause duplicate classes or version conflicts.
- The generated Gradle export currently uses Android Gradle Plugin 8.10.1, while APK metadata says the packaged app was built with AGP 7.1.2; its app dependency block is empty. Restore the original-compatible toolchain rather than trusting the generated root file.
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


## Additional exact runtime versions recovered from APK properties

The exported APK resource tree contains these component metadata values. These are packaged component versions, not proof that every component was declared directly by the app module:

- Firebase Auth 21.0.8
- Firebase Messaging 20.2.0
- Firebase Analytics 17.5.0
- Firebase Crashlytics 17.3.0
- Google Play Services Auth 20.1.0
- Google Play Services Auth API Phone 18.0.1
- Firebase Common 20.1.2; Firebase Components 17.0.1; Firebase Installations 16.3.4
- Google Play Services Base 18.0.1; Tasks 18.0.1; Basement 18.1.0
- Android Annotations API 3.2

The separate Gradle candidate has been updated with the exact Firebase and Play Services runtime versions above. It also includes provisional ConstraintLayout/lifecycle entries clearly marked for validation; those are not APK-confirmed versions. Retrofit, OkHttp, Gson, Glide, and the remaining third-party UI artifact versions are still unresolved.
