# My Best 60
1. ارفعي المشروع إلى GitHub → تبويب Actions → Build APK → حمّلي `my-best-60-apk`.
2. محلياً: `npm install && npm run build && npx cap add android && npx cap sync android && cd android && ./gradlew assembleDebug`
Min SDK 24 · Target SDK 34 (Capacitor 6) · Java 17. البيانات محفوظة محلياً (Capacitor Preferences) ولا حاجة لحساب.
