# 06 | تشريح data/db.json

الملف [data/db.json](../../data/db.json) كائن جذري في الأسطر 1–23. فيه مجموعة واحدة `projects` في 2–21، ومرجع وصف بنية `$schema` في 22. لا جداول أو علاقات بين مجموعات أو migrations، أي خطوات مبرمجة لترقية قاعدة بيانات.

|الأسطر|id|title|details|completed|
|---|---|---|---|---|
|3–8|`jPN3HSY21t0`|d asd|نص قصير ينتهي بمسافة|true|
|9–14|`wjMpvPA86b0`|Abdullah khkhkh|نص تجريبي أطول بمسافات متكررة|false|
|15–20|`DTOPRgTOwMY`|sa|sasasasasa|true|

المعرّفات الثلاثة مختلفة، ولا حقول إضافية داخل السجلات. العينة تمثّل لحظة الفحص وقد تتغير لاحقاً. راجع أي أسماء ونصوص قبل النشر.

```mermaid
erDiagram
  DOCUMENT ||--o{ PROJECT : contains
  DOCUMENT {
    array projects
    string schemaReference
  }
  PROJECT {
    string id PK
    string title
    string details
    boolean completed
  }
```

DOCUMENT تسمية توضيحية لجذر الملف، وschemaReference يمثّل `$schema`. الرمز PK يعني مفتاح التعرف المنطقي في الرسم فقط. العلاقة احتواء من صفر إلى عدة عناصر. مسار edit ومفتاح Vue يشيران إلى السجل نفسه دون تخزين Foreign Key في مجموعة ثانية.

## ما الذي يفرض شكل السجل؟

- `id` نص يحدده الخادم. `node_modules/json-server/lib/adapters/normalized-adapter.js:13–24` يحوّل الأرقام إلى نصوص ويملأ المفقود. عند POST ينشئ `node_modules/json-server/lib/service.js:103–110` معرّفاً جديداً. تحويله إلى رقم في العميل يكسر المقارنة الصارمة في `src/views/HomeView.vue:21–30`.
- `title` و`details` نصان يتطلبهما النموذج. الأول يظهر كعنوان والثاني داخل شرط في `src/components/SingleProject.vue:4–16`. لا يزيل الكود المسافات تلقائياً.
- `completed` قيمة Boolean منطقية تبدأ false في `src/views/Addproject.vue:24–28`. النص `"false"` قيمة غير فارغة تعتبر صادقة في JavaScript فتدخل فلتر المنجز بالخطأ.
- `$schema` يشير إلى `./node_modules/json-server/schema.json`. عند حلّه نسبة إلى data سيبحث المحرر تحت `data/node_modules` وهو غير موجود. الملف المثبت في الجذر يقبل مصفوفات أو كائنات في `node_modules/json-server/schema.json:1–10` ولا يصف حقول Project. المحوّل يحذف المرجع عند القراءة ويعيد المسار الافتراضي عند الكتابة في `node_modules/json-server/lib/adapters/normalized-adapter.js:2–30`. تغيير السطر يدوياً قد لا يدوم، فالأفضل إعداد الربط في المحرر.
- لا توجد **TypeScript interfaces** أو فحوص أنواع للـprops. لتصور العقد فقط، الشكل الذهني هو `{ id: string, title: string, details: string, completed: boolean }`. طلب الإنشاء يستثني id، وطلب التعديل يحمل جزءاً من الخصائص. حتى مع TypeScript يبقى التحقق من JSON الوارد وقت التشغيل ضرورياً.

## دورة سجل

1. **Create** يرسل `src/views/Addproject.vue:24–33` مثلاً `{"title":"sa","details":"sasasasasa","completed":false}`. هذا مثال مشتق من العينة ولا يثبت تاريخ إنشائها. يضيف الخادم id ويكتب الملف.
2. **Read** يطلب `src/views/EditProject.vue:21–30` العنوان `/projects/DTOPRgTOwMY` عند فتح السجل الثالث، وينسخ نصّيه إلى النموذج.
3. **Update** ترسل علامة الإنجاز لهذا السجل `{"completed":false}` لأن قيمته الحالية true. يدمج الخادم الحقل ويكتب، ثم تقلب Home القيمة المحلية بعد الحدث. تعديل الوصف من Edit يترك completed كما هي.
4. **Delete** طلب `DELETE /projects/DTOPRgTOwMY` سيزيله من المصفوفة المخزّنة. على الواجهة يبني `handleDelete` مصفوفة بدونه. هذا شرح للأثر، ولم يُحذف سجل من الملف الأصلي.

الحفظ يحدث في الخدمة عبر `db.write()` كما يظهر في `service.js:109` و130 و157 داخل مكتبة JSON Server. تحديث مصفوفة Vue وحدها لا يكتب الملف. إعادة تحميل Home تكشف الفرق بين النسختين.

---
[الفهرس](README.md) · [السابق](05-BACKEND.md) · [التالي](07-FEATURES.md)
