# 08 | رحلة المستخدم وتدفق البيانات

## البداية

1. يفتح المتصفح عنوان Vite. يقرأ `index.html:5–16`، يطلب الأنماط والأيقونات ويجد `div#app` ويشغّل وحدة main.js.
2. ينفّذ `src/main.js:1–11` الاستيرادات ثم createApp ثم use ثم mount. يطابق Router العنوان الحالي. زيارة `/edit/jPN3HSY21t0` مباشرة لا تستدعي Home أولاً.
3. يعرض `src/App.vue:10–13` Navbar وRouterView. على `/` يبدأ Home بـ `[]` و`all`. بعد mounted يصل GET إلى JSON Server ويفك Vue البيانات عبر كود Fetch في `src/views/HomeView.vue:8–19`.
4. تعيد filteredProjects جميع العناصر. ينشئ التكرار في 49–59 بطاقة لكل id. لكل بطاقة showDetails مغلق وuri مستقل.

```mermaid
sequenceDiagram
  actor U as User
  participant H as HomeView
  participant C as SingleProject
  participant S as JSON Server
  participant D as db.json
  H->>S: GET /projects
  S-->>H: 200 array
  H->>C: project prop
  U->>C: check
  C->>S: PATCH completed
  alt successful write
    S->>D: write
    S-->>C: 200 updated project
    C-->>H: completed(id)
    H->>H: find and invert, recompute filter
  else HTTP error
    S-->>C: 404
    C-->>H: completed(id) also emitted
  else network failure
    C->>C: catch and log
  end
```

الخدمة تخدم القراءات من بيانات محمّلة، لذلك لا يفترض الرسم قراءة القرص عند كل GET. فرع 404 يصف الخلل الحالي في `src/components/SingleProject.vue:57–60`.

## تتبع جلسة على نسخة من العينة

|فعل المستخدم|النتيجة الداخلية عند النجاح|ما تراه|
|---|---|---|
|يفتح All|GET للمجموعة|3 بطاقات|
|يختار ongoing|filterChange ثم current ثم computed|بطاقة `wjMpvPA86b0` فقط|
|ينقر عنوانها مرتين|تبديل showDetails مرتين|ظهور ثم اختفاء الوصف بلا شبكة|
|ينقر check|PATCH بقيمة true ثم completed(id)|قائمة جارية فارغة بلا رسالة|
|يختار completed وينقر check لنفس السجل|PATCH بقيمة false ثم تحديث الأب|يبقى مشروعان منجزان|
|يفتح Add Project ويكتب عنواناً ووصفاً ويرسل|POST ثم push ثم GET|4 بطاقات وعودة الفلتر إلى all|
|يختار edit للجديد ويغير الوصف ويحفظ|GET بالمعرّف ثم PATCH للنصين ثم GET للقائمة|4 بطاقات والوصف الجديد عند فتحه|
|يحذف الجديد|DELETE ثم delete(id) ثم filter|3 بطاقات دون GET إضافي|
|يعيد تحميل الصفحة|إعادة إنشاء التطبيق وGET|تُستعاد البيانات المحفوظة، وتزول حالة الفتح والفلتر|

```mermaid
sequenceDiagram
  actor U as User
  participant R as Router
  participant F as Add or Edit
  participant S as API
  participant H as Home
  U->>R: /add or /edit/:id
  R->>F: mount
  opt Edit only
    F->>S: GET /projects/:id
    S-->>F: project
  end
  U->>F: submit valid form
  alt Add
    F->>S: POST /projects
    S-->>F: 201
  else Edit
    F->>S: PATCH /projects/:id
    S-->>F: 200
  end
  F->>R: push Home
  R->>H: mount
  H->>S: GET /projects
  S-->>H: refreshed list
```

راجع `src/views/Addproject.vue:29–37` و`src/views/EditProject.vue:24–43`. إذا كان حقل فارغاً يتوقف المسار قبل submit بفضل required. إذا فشل الاتصال وقت الحفظ يدخل catch وتبقى الشاشة بلا توضيح. عند رد HTTP غير ناجح قد يحصل push أيضاً. عند فتح معرّف مفقود يرجع كائن error بلا title أو details، فيقرأ الكود خصائص غير موجودة. لا تُعرض شاشة 404.

**تجربة تشخيصية** افتح Network وفعّل الاحتفاظ بالسجل. امسح الطلبات ثم بدّل الفلتر وافتح وصفاً. لا تتوقع طلبات projects. قارن ذلك بالحفظ في Edit. إذا ظهر PATCH فقط دون GET فتحقق من حصول التنقل، وإذا عاد النص القديم افحص Status وPayload قبل فحص CSS.

---
[الفهرس](README.md) · [السابق](07-FEATURES.md) · [التالي](09-SOFTWARE-ENGINEERING.md)
