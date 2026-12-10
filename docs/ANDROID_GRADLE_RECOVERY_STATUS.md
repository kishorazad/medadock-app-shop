# Gradle recovery candidate status

A separate candidate configuration was prepared from the supplied APK. It is intentionally not installed over the JADX export's existing Gradle files.

## APK-confirmed build metadata
- Android Gradle Plugin 7.1.2 (`META-INF/com/android/build/gradle/app-metadata.properties`)
- compile SDK 32, min SDK 21, target SDK 32
- Razorpay Checkout SDK 1.6.10
- Material Components 1.5.0
- AndroidX versions captured in `docs/ANDROID_GRADLE_DEPENDENCY_AUDIT.md`
- RxJava 2.1.0

## Candidate files
The candidate package contains root `build.gradle`, `settings.gradle`, `gradle.properties`, and `app/build.gradle`. It is separate from the JADX source export and does not replace the original project files.

## Known blockers
- The APK does not preserve the complete original Maven dependency graph or direct-vs-transitive declarations.
- Retrofit, OkHttp, Gson, Glide, Firebase and several UI widget library versions remain unresolved.
- ConstraintLayout is used by resources but its exact artifact version was not recovered.
- No Gradle wrapper or Android SDK is installed in the current working environment, so no build was run.
- The JADX export includes thousands of decompiled dependency classes; those should not be compiled as application source. The source set needs cleanup/selection before a real build.

Treat this as a recovery starting point only, not a release-ready Android build. Restore missing dependency versions from original build artifacts/SBOM or a trusted APK dependency analysis, then compile with JDK 11 and Gradle 7.2 compatible with AGP 7.1.2.