# 07 | الميزات من داخل الكود

المقتطفات التالية من الملفات المشار إليها. كل تجربة كتابة تفترض نسخة تدريبية. راقب Network لمعرفة الطلبات وVue DevTools لمعرفة الحالة.

## 1. التنقل وعرض القائمة

في `src/components/Navbar.vue:3–4` الرابط `<router-link :to="{ name: 'Home' }">Home</router-link>` يطلب المسار بالاسم. بعد مطابقته في `src/router/index.js:9–13` تنفّذ Vue خطاف **mounted**، دالة دورة الحياة بعد تركيب الشاشة.

```js
fetch("http://localhost:3000/projects")
  .then((res) => res.json())
  .then((data) => (this.projects = data))
  .catch((err) => console.log(err.message));
```

`src/views/HomeView.vue:15–18`. الطلب GET ضمنياً. ينتظر then الثاني نتيجة فك النص، فتستبدل المصفوفة ويعيد Vue حساب البطاقات. التحدي أن البيانات تصل لاحقاً. البداية بمصفوفة فارغة تمنع الوصول إلى length على قيمة غير معرّفة، لكنها تخفي الفرق بين الانتظار والفراغ. الانتقال للرئيسية وهي نشطة أصلاً لا يضمن إعادة تركيبها.

## 2. كشف الوصف

```vue
<h3 @click="showDetails = !showDetails">{{ project.title }}</h3>
```

`src/components/SingleProject.vue:4` و15–17 و37–42. علامتا الأقواس تعرضان قيمة نصية. يبدّل النقر قيمة محلية، وينشئ v-if كتلة الوصف أو يزيلها. يمكن فتح بطاقتين لأن لكل نسخة data مستقلة. لا GET إضافياً، فالوصف موجود أصلاً في رد القائمة. الكلفة هي تنزيل كل الأوصاف حتى لو لم تُعرض.

## 3. الفلترة

```js
this.$emit("filterChange", by);
```

`src/components/FilterNav.vue:19–21` يرسل اسم الفلتر. يغيّر الأب current في `src/views/HomeView.vue:49` ويعيده للطفل لتلوين الاختيار. ثم يعمل هذا الفرع من 34–41.

```js
if (this.current === "ongoing") {
  return this.projects.filter((project) => !project.completed);
}
```

لفرع completed الشرط المعاكس، والافتراضي يعيد المصفوفة الأصلية. التحدي الحفاظ على المشاريع المخفية. تنشئ filter مصفوفة جديدة بمراجع السجلات نفسها فلا تحتاج نسخة يدوية لكل فلتر. لا طلب شبكة عند التبديل.

## 4. إنشاء مشروع

```js
let project = {
  title: this.title,
  details: this.details,
  completed: false,
};
```

`src/views/Addproject.vue:2–8` و23–37. بعد فحص HTML يلتقط submit القيم من v-model، يحدد الحالة صراحة، ثم يرسل JSON عبر POST. لا ينشئ العميل id. يستدعي `this.$router.push({ name: "Home" })` فتقرأ الشاشة القائمة مجدداً. بهذا تظهر هوية الخادم دون توليد محلي، بكلفة GET آخر. الضغط مرتين قبل الرد قد يرسل سجلين. الحل المقترح قفل الإرسال أثناء الانتظار.

## 5. تعديل النصوص

```js
this.title = project.title;
this.details = project.details;
```

`src/components/SingleProject.vue:6–8` يمرر project.id، و`src/router/index.js:20–24` يحوله إلى prop. عند فتح الرابط مباشرة يقرأ `src/views/EditProject.vue:24–30` السجل بدلاً من الاعتماد على زيارة Home. السطر 38 يرسل `JSON.stringify({ title: this.title, details: this.details })`. PATCH يحافظ على حالة الإنجاز. إذا تغير id في المسار مع إعادة استخدام نفس النسخة، يظل uri المحسوب مرة واحدة في السطر 21 قديماً. الحل المقترح مراقبة id وإعادة التحميل ومنع الرد القديم من الكتابة فوق أحدث مسودة.

## 6. تبديل الإنجاز

```js
body: JSON.stringify({ completed: !this.project.completed }),
```

في `src/components/SingleProject.vue:51–60` تُحسب القيمة المطلوبة عند الضغط. بعد الرد يرسل الطفل `this.$emit("completed", this.project.id)`. يبحث الأب عن السجل بواسطة find في `src/views/HomeView.vue:26–31` ثم ينفذ `p.completed = !p.completed`. يفعّل سطر البطاقة 2 الصنف complete فيتغير الحد ولون العلامة في 94–100. يعاد حساب الفلتر أيضاً.

التحدي أن قيمة الطلب حُسبت في وقت مختلف عن قلب القيمة المحلية. إذا بدأت false وأرسلت طلبين قبل الرد فكلاهما يطلب true، لكن ردين يقلبان الواجهة إلى true ثم false. عالج ذلك بقفل لكل سجل وتطبيق القيمة التي يعيدها الخادم، وفحص وجود p قبل التعديل.

## 7. الحذف

```js
fetch(this.uri, { method: "DELETE" })
  .then(() => this.$emit("delete", this.project.id))
  .catch((err) => console.log(err.message));
```

`src/components/SingleProject.vue:45–48`. يستقبل الأب id عبر `@delete="handleDelete"` في `src/views/HomeView.vue:55` ويعيد بناء القائمة بشرط `project.id !== id` في 21–25. لا إعادة جلب، ولا حاجة لمعرفة ترتيب البطاقة. الانتظار حتى وصول رد يقلل التحديث المبكر، لكنه لا يثبت النجاح. افحص res.ok وأظهر خطأ وأضف تأكيداً قبل الإرسال. حالياً لا يوجد تراجع.

---
[الفهرس](README.md) · [السابق](06-DATABASE.md) · [التالي](08-DATA-FLOW.md)
