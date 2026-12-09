# تطبيق طلب شراء (PR) — أوفلاين

## تجربة سريعة على الكمبيوتر
افتح الملف `www/index.html` في Chrome — شغال بدون إنترنت.

## عمل APK (بدون Android Studio) — عن طريق GitHub
1. اعمل حساب على github.com (مجاني) وأنشئ Repository جديد (Private).
2. ارفع محتويات المجلد ده كلها (بما فيها مجلد `.github`).
3. افتح تبويب **Actions** ← هيشتغل **Build APK** لوحده (أو اضغط Run workflow). يخلص في 4-6 دقايق.
4. افتح التشغيلة الخضراء ← من تحت **Artifacts** نزّل `purchase-request-apk` ← فك الضغط وهتلاقي `app-debug.apk`.
5. ابعته للموبايل وثبّته (فعّل "التثبيت من مصادر غير معروفة").

## عمل APK من Android Studio
```
npm install
npx cap add android
npx cap sync android
npx cap open android      # Build > Build APK(s)
```

## المعادلات (نفس الشيت الأصلية)
- الإجمالي لكل صنف = الكمية المطلوبة × الفئة المتوقعة (`=D8*E8`)
- الإجمالي الكلي = مجموع كل الأصناف (`=SUM(F8:F22)`) ويتمدد تلقائي لو زودت أصناف.
