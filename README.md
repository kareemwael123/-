# NVIDIA AI Studio (Arabic)

واجهة ويب كاملة لتجربة موديلات NVIDIA للكتابة والصور من خلال NVIDIA NIM API.

## المزايا
- تحميل موديلات NVIDIA مباشرة من API (`/v1/models`).
- تبويب خاص بموديلات الكتابة (Chat Completions).
- تبويب خاص بموديلات الصور (Image Generation).
- اختيار الموديل المطلوب من قائمة واحدة.
- واجهة عربية جاهزة.

## التشغيل
1. تثبيت الحزم:
   ```bash
   npm install
   ```
2. (اختياري) أضف المفتاح في `.env`:
   ```bash
   VITE_NVIDIA_API_KEY=nvapi-...
   ```
3. تشغيل المشروع:
   ```bash
   npm run dev
   ```

> يمكنك أيضاً إدخال الـ API Key مباشرة من الواجهة بدون `.env`.
