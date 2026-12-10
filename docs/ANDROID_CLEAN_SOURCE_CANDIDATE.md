# Clean Android source candidate prepared

On 2026-12-10 a clean Android source candidate was assembled from the supplied APK and JADX export.

## Completed
- Filtered the JADX Java tree from 8,965 Java files down to 349 app-owned files under `com/medadock/app`.
- Excluded decompiled third-party and Android framework/library source trees so Gradle dependencies, rather than duplicate source copies, will provide those libraries.
- Preserved the original decoded AndroidManifest.xml, 183 resource directories, and app assets.
- Applied the prepared Razorpay patch versions of `OrderPaymentSelectionActivity.java` and `ApiService.java` to this separate candidate only.
- Added the recovered Gradle candidate files, without overwriting the original JADX export.

## Output
`medadock-android-clean-source-candidate.zip` is a 5.8 MB clean source candidate. It is not an APK and has not been compiled.

## Remaining blockers
- Exact dependency versions are still unresolved for Retrofit, OkHttp, Gson, Glide, ConstraintLayout, and some UI widgets.
- The JADX export does not include a Gradle wrapper. The current build environment has Java 21 but no Gradle executable or Android SDK. AGP 7.1.2 expects a compatible Gradle 7.2/JDK 11 toolchain; use the matching Android SDK platform/build tools.
- JADX-generated Java may have decompiler artifacts; compilation may expose further source issues.
- No APK/AAB build or Razorpay end-to-end test has been performed.

No layouts, resources, old production systems, or live payment settings were changed.