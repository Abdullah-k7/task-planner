# 03 | خريطة التطبيق

**SPA** تعني صفحة HTML واحدة يعرض ضمنها Vue شاشات مختلفة عند التنقل. **Client-side Rendering** يعني أن المتصفح يبني الواجهة من JavaScript. الخدمة التجريبية عملية ثانية.

```mermaid
flowchart TD
  HTML["index.html"] --> Main["src/main.js"]
  Main --> A["App.vue"]
  Main --> R["router/index.js"]
  A --> N["Navbar"]
  N -->|RouterLink| R
  A --> V["RouterView"]
  R --> V
  V --> H["HomeView"]
  V --> Add["Addproject"]
  V --> Edit["EditProject"]
  H -->|current| F["FilterNav"]
  F -->|filterChange| H
  H -->|project| S["SingleProject"]
  S -->|delete / completed| H
  S -->|EditProject + id| R
  H -->|GET| J["JSON Server"]
  Add -->|POST| J
  Edit -->|GET / PATCH| J
  S -->|PATCH / DELETE| J
  J <-->|read / write| D[("data/db.json")]
```

أسهم HTTP تحدد من يبدأ الطلب. الرد يعود إلى المستدعي نفسه.

|المسار|المسؤولية|
|---|---|
|`index.html:2–16` و`public/favicon.ico`|لغة المستند والخطوط وحجم العرض ورمز التبويب ونقطة التركيب|
|`src/main.js:1–11`|استيراد CSS وإنشاء التطبيق وتسجيل Router قبل ربطه بـ `#app`|
|`src/App.vue:1–27`|الغلاف الثابت وشريط التنقل ومكان الشاشة والتنسيق العام|
|`src/router/index.js:1–29`|استيراد الشاشات مسبقاً وتعريف المسارات وتصدير router|
|`src/views/HomeView.vue:1–62`|مالك المجموعة والفلتر ومنسق الأحداث|
|`src/views/Addproject.vue:1–83`|نموذج الإنشاء والطلب والتنسيق|
|`src/views/EditProject.vue:1–89`|استقبال المعرّف وتهيئة النموذج وتعديل السجل|
|`src/components/Navbar.vue:1–28`|روابط ثابتة وإبراز الرابط الفعال|
|`src/components/FilterNav.vue:1–43`|خيارات الفلتر وإبلاغ الأب|
|`src/components/SingleProject.vue:1–101`|بطاقة واحدة وتفاصيلها وإجراءات الشبكة والرابط|
|`src/assets/main.css` و`src/assets/base.css`|فارغان عند الفحص. الأول مستورد والثاني غير مستورد|
|`src/assets/logo.svg:1`|شعار Vue غير مستعمل|
|`data/db.json:1–23`|مجموعة المشاريع ومرجع Schema|
|`package.json:1–24` و`package-lock.json`|تعريف الحزمة والأوامر وتثبيت الإصدارات|
|`vite.config.js:1–18` و`jsconfig.json:1–8`|حل مسارات الاستيراد في البناء والمحرر|
|`.vscode/settings.json:1–8` و`.vscode/extensions.json:1–3`|تجميع الملفات بصرياً وتوصية إضافة. أسماء أطر الاختبار هنا أنماط عرض فقط|
|`.gitignore:1–39` و`README.md:1–38`|استثناءات Git وإرشادات قالب Vue|
|`node_modules/` و`.qodo/`|تبعيات محلية ومجلد أدوات بلا ملفات تنفيذ مشروع ظاهرة|

## لماذا يوجد إعدادان لـ @؟

في `src/router/index.js:2–4` يأتي Home بمسار نسبي وشاشتا النموذج ببادئة `@/`. يحل Vite الرمز إلى `src` في `vite.config.js:13–16` ويعرف المحرر المعنى نفسه عبر `jsconfig.json:2–5`. تعريفه للمحرر فقط قد يجعل الانتقال إلى الملف يعمل بينما يفشل البناء.

## قراءة التصميم

**Component-based Architecture** تقسّم الواجهة إلى وحدات. HomeView أقرب إلى Container يملك البيانات، وFilterNav مكوّن عرض. البطاقة تجمع العرض والاتصال بالخدمة، لذلك الفصل جزئي. لا طبقة Service موحدة أو Store مشترك. يبقى Navbar خارج RouterView في `src/App.vue:10–13` بينما تزول حالة Home عند الانتقال للإضافة لغياب KeepAlive. هذا يفسر إعادة جلب القائمة بعد الحفظ.

---
[الفهرس](README.md) · [السابق](02-TECHNOLOGY-STACK.md) · [التالي](04-FRONTEND.md)
