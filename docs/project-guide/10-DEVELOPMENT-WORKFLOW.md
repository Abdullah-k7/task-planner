# 10 | من نسخة محلية إلى عرض قابل للتكرار

## نقطة البداية

`README.md:1–7` يشبه قالب Vue مع Vite، لكن أمر الإنشاء الأصلي غير موثق. فشل `git status` و`git log` لأن المجلد ليس ضمن مستودع Git عند الفحص. لا تتوفر commits أو فروع أو remote يمكن تحليلها. لا تحتاج لإعادة توليد المشروع لتشغيله.

من جذر المشروع، استخدم PowerShell. يتطلب `package.json:21–23` الإصدار `^22.18.0 || >=24.12.0`، أي 22 ابتداءً من 22.18 وحتى قبل 23، أو 24.12 فأحدث. بيئة الفحص Node 22.22.2 وnpm 11.21.3.

```powershell
node --version
npm.cmd --version
npm.cmd ci
npm.cmd ls --depth=0
```

استخدم ci لنسخة جديدة متوافقة مع القفل. يعيد إنشاء node_modules، لذلك لا تحتاجه إذا كانت الحزم مثبتة وسليمة. `npm install` موصى به في `README.md:22–26` ويمكنه تحديث القفل. استخدمه عند تغيير التبعيات عمداً.

## شغّل عمليتين

**النافذة الأولى** لتجربة CRUD من دون تغيير الأصل. يولّد الأمر اسماً جديداً خارج المستودع ويستخدم JSON Server المثبت محلياً.

```powershell
$demo = Join-Path $env:TEMP ("planner-" + [guid]::NewGuid() + ".json")
Copy-Item -LiteralPath .\data\db.json -Destination $demo
npx.cmd json-server $demo --port 3000
```

للحفظ في الملف الحقيقي اختر بدلاً منها `npx.cmd json-server data/db.json --port 3000`. لا تشغّل الاثنين على المنفذ نفسه. في الحالتين افتح `http://localhost:3000/projects` وتأكد أن الرد مصفوفة.

**النافذة الثانية** من جذر المشروع.

```powershell
npm.cmd run dev
```

افتح عنوان Local الذي يطبعه Vite. إذا ظهرت روابط بلا بطاقات افحص Network ثم حالة GET وشكل الرد. إذا كان 3000 مشغولاً تحقق من الخدمة القائمة قبل اختيار منفذ آخر، فالعميل يستخدم 3000 مباشرة. أوقف كل عملية من نافذتها بـ Ctrl+C. النسخة المؤقتة تبقى في مجلد النظام المؤقت.

## الإعدادات والبيئات

لا ملفات .env ظاهرة أو متغير API خاص. `import.meta.env.BASE_URL` في `src/router/index.js:7` يضبط مسار الواجهة. لا يغيّر عنوان JSON Server. اقتراح لاحق توحيد العنوان في `VITE_API_URL`. كل قيمة VITE_ مستخدمة بالعميل قابلة للقراءة في البناء، لذلك لا تضع أسراراً فيها. راجع [Vite Env Variables](https://vite.dev/guide/env-and-mode).

## البناء والنشر

```powershell
npm.cmd run build
npm.cmd run preview
```

تحدد `package.json:6–10` هذه الأوامر. يبني الأول أصول الواجهة في dist، ويعاين الثاني البناء محلياً. أبقِ API متاحة. رفع dist وحده يجعل localhost يشير إلى جهاز الزائر. للنشر جهّز خدمة مناسبة وعنوانها قبل البناء، واضبط base إذا استُخدم مسار فرعي، وأعد طلبات شاشات SPA التي لا تقابل ملفاً إلى index.html دون اعتراض API. اختبر تحديث `/edit/jPN3HSY21t0` مباشرة. راجع [Vue Router History Mode](https://router.vuejs.org/guide/essentials/history-mode.html). لا يوجد إعداد استضافة أو CI في الملفات المفحوصة.

## ماذا اختُبر؟

- التبعيات المباشرة مطابقة للقفل. نجح بناء Vite البرمجي بـ `build({ build: { write: false } })` مع 39 وحدة محوّلة. لم يُكتب dist ولم يُختبر نشر فعلي.
- استُخدم createApp من مكتبة JSON Server مع Low وMemory وNormalizedAdapter على نسخة بيانات، وخادم HTTP محلي مؤقت. نجحت قراءات القائمة والاستعلامات الأربعة وإنشاء سجل وقراءته وتعديله واستبداله وحذفه ثم التحقق من 404. هذا يختبر عقد الخدمة دون الكتابة على القرص.
- لا يوجد test script أو اختبارات مرفقة. لم تُنفّذ رحلة متصفح كاملة. حالات الواجهة مبنية على تحليل المصدر. الاختبارات التالية مقترحة.

|المستوى|التجربة|معيار النجاح|
|---|---|---|
|يدوي|نفّذ [رحلة الفصل 8](08-DATA-FLOW.md) على النسخة المؤقتة ثم حدّث الصفحة|الأعداد المتوقعة ودوام التعديلات|
|Unit، دالة معزولة|اختبر شروط الفلتر بمصفوفة خالية ومختلطة|النتيجة صحيحة والأصل لم يتغير|
|Component، مكوّن|باستخدام Vitest وVue Test Utils مستقبلاً، انقر ongoing وراقب emit|حدث واحد بقيمة ongoing|
|Integration، وحدات مترابطة|أعد 404 عند PATCH بعد نجاح قراءة النموذج|بعد الإصلاح تبقى المسودة ويظهر الخطأ|
|E2E، رحلة متصفح|استخدم Playwright مستقبلاً لإنشاء وتعديل وإنجاز وحذف سجل تجريبي|تتطابق الواجهة والخدمة بعد reload|

## قبل أول رفع إلى Git

1. راجع بيانات `data/db.json` واستبدل أي محتوى شخصي بعينة مناسبة قبل نشرها. راجع `.gitignore:10–20`، فهو يستثني node_modules وdist وملفات *.local وإعدادات المحرر عدا extensions.json. لا يغطي تلقائياً كل ملفات .env أو ملف البيانات.
2. أضف تعليمات تشغيل الخادم إلى README الرئيسي مستقبلاً أو اربطه بهذا الدليل. ملف الجذر الحالي لا يذكر تشغيل الخدمة.
3. الأوامر الآتية مثال بعد مراجعة الملفات واختيار نشر العينة. لم تُنفذ هنا.

```powershell
git init
git status --short
git add .gitignore .vscode/extensions.json README.md package.json package-lock.json index.html jsconfig.json vite.config.js public src data/db.json docs/project-guide
git diff --cached --stat
git diff --cached
git commit -m "Document and add Vue project planner"
git branch -M main
```

بعد إنشاء مستودع بعيد فارغ وإقرار النشر، استخدم `git remote add origin <repository-url>` مع رابطك الفعلي ثم `git push -u origin main`. لا تضع بيانات اعتماد في الرابط. رفع الكود إلى GitHub لا يشغّل API أو ينشر التطبيق تلقائياً.

---
[الفهرس](README.md) · [السابق](09-SOFTWARE-ENGINEERING.md) · [التالي](11-CODE-REVIEW.md)
