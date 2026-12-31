[![Saif Studio • Digital tools by Saif S. Seead](public/cover.jpg)](https://saif97o.github.io/Saif-Studio-Hub/)

<p align="center">
<a href="https://saif97o.github.io/Saif-Studio-Hub/"><img height="44" alt="Open Saif Studio" src="https://img.shields.io/badge/Open_Saif_Studio-2146db?style=for-the-badge"></a>
</p>

<p align="center">
<a href="https://github.com/Saif97o/Saif-Studio-Hub/actions/workflows/studio.yml"><img alt="Studio workflow" src="https://github.com/Saif97o/Saif-Studio-Hub/actions/workflows/studio.yml/badge.svg"></a>
<img src="https://img.shields.io/badge/React-19-151923" alt="React 19">
<img src="https://img.shields.io/badge/TypeScript-6-2146db" alt="TypeScript 6">
<img src="https://img.shields.io/badge/Vite-8-141923" alt="Vite 8">
</p>

<div dir="rtl">

## [استوديو سيف | افتح مكتبة المشاريع](https://saif97o.github.io/Saif-Studio-Hub/)

ابحث باسم المهمة بالعربية أو الإنجليزية. جرّب «فاتورة» أو «قص» أو «ورقة»، واضغط Enter لفتح النتيجة الأولى. احفظ أدواتك بالقلب وبدّل بين الشبكة والقائمة. تعرض أيقونة العين صورة الواجهة الفعلية، وتفتح أيقونة المعلومات المميزات والتقنيات ورابط المستودع.

**العمل داخل الاستوديو** يبقي الأدوات المتوافقة مفتوحة حتى مغادرة الصفحة. احفظ عملك داخل الأداة نفسها قبل التحديث. عند الحاجة إلى صلاحيات الكاميرا أو طباعة مستقلة أو تنزيل لا يعمل ضمن الإطار، استخدم زر الفتح المستقل. لا تنتقل المدخلات غير المحفوظة إلى التبويب الجديد.

</div>

![Arabic project library](docs/light.jpg)

## From idea to print

A bilingual portfolio and launcher built around everyday print-shop tasks. Press **Ctrl / Cmd + K** to search. Use the heart to save a tool on this device. Choose the list view, sort by recent changes or revisit your most-used tools. The app shell and bundled screenshots work offline after the first successful cache. Linked apps require a connection.

| Project | الاستخدام | Purpose |
|---|---|---|
| [StickerSize](https://saif97o.github.io/sticker-size/) | توزيع الملصقات | Label planning and cut lines |
| [PrintLayout Pro](https://saif97o.github.io/PrintLayout-Pro/) | تجهيز أوراق الطباعة | Imposition and serial numbering |
| [Invoice Studio](https://saif97o.github.io/Invoice-Studio/) | إدارة الفواتير | Sales and backups |
| [Baynana](https://saif97o.github.io/Baynana/) | بطاقات المدن | Map keepsakes |
| [Warqa](https://saif97o.github.io/warqa/) | طباعة المستمسكات | Document preparation |
| [PrintMargin Pro](https://saif97o.github.io/PrintMargin-Pro/) | حساب البادئة | Print centering |
| [Saif Studio](https://saif97o.github.io/Saif-Studio/) | الاستوديو الأصلي | Original print workspace |

<p align="center"><img src="docs/dark.jpg" width="73%" alt="English dark theme"> <img src="docs/mobile.jpg" width="23%" alt="Mobile library"></p>

<div dir="rtl">

## إدارة الفهرس

1. لتعديل الفهرس من حساب المالك استخدم [تعديل ملف المشاريع](https://github.com/Saif97o/Saif-Studio-Hub/edit/main/data/projects.json). لاستخدام الواجهة الرسومية شغّل npm ci ثم npm run dev وافتح [المحرر المحلي](http://localhost:5173/#editor) واضغط «إضافة مشروع» أو رمز القلم. اختر معرّفاً ثابتاً بحروف لاتينية وأرقام وشرطات. اكتب التصنيف باللغتين لإنشاء تصنيف جديد. استخدم روابط HTTPS عامة فقط.
2. أضف الشعار والغلاف، ثم احفظ محلياً. اسحب الصفوف لترتيبها أو استخدم الأسهم. النجمة للتمييز والعين للإخفاء. حذف الصف يزيله من الفهرس فقط. راجع التغييرات بزر «معاينة».
3. صدّر نسخة احتياطية. انشر الملف باسم projects.json داخل [مجلد البيانات](https://github.com/Saif97o/Saif-Studio-Hub/upload/main/data) من حساب GitHub المخوّل. راجع الفرق قبل اعتماد التعديل. مسودة المتصفح لا تتحدث تلقائياً بعد المزامنة. صدّرها قبل استعادة النسخة المنشورة.
4. لإضافة مشروع تلقائياً، انشر موقع GitHub Pages عاماً مع وصف ورابط Pages القياسي في About أو وسم studio-ready مع الوصف. [شغّل Studio يدوياً](https://github.com/Saif97o/Saif-Studio-Hub/actions/workflows/studio.yml) من Run workflow على main أو انتظر الدورة القادمة. أضف النطاقات الخاصة والمواقع الخارجية يدوياً.

ملف البيانات عام حتى عندما تخفي بطاقة. لا تضع فيه أي مفاتيح أو بيانات خاصة. لا تتضمن المنصة العامة محرراً. يقتصر النشر والتشغيل اليدوي على حساب المالك Saif97o. تعمل المزامنة الأسبوعية الأحد الساعة ٣:١٧ فجراً بتوقيت بغداد.

</div>

## Catalog and deployment

- The [development-only editor](http://localhost:5173/#editor) supports editing, image imports, preview, reordering, visibility, featured projects, JSON import and export. Browser drafts are local. The production bundle excludes the editor. The workflow checks the owner account ID and the triggering account before publishing. Keep backups before replacing a draft. Images count toward browser storage limits.
- [data/projects.json](data/projects.json) is the manual catalog. Copy a record, give it a unique ID and URL, set both language fields, categories, features, dates, color and order. For external sites set managed and embed to false, and use an empty repo string if needed. Set visible to false or status to draft to hide a record. Use the editor to remove a record and suppress its automatic reappearance. Never store private material here.
- [Studio workflow](.github/workflows/studio.yml) runs weekly on Sunday at 00:17 UTC and by manual dispatch on main. It reads the public Saif97o inventory and verifies standard Pages HTML. New entries need a description and either a matching Pages homepage or the studio-ready topic. Archived, disabled, private, experimental and forked repositories are excluded. Supply translated copy and screenshots in the editor for newly discovered tools. Automatic entries open separately by default.
- The sync job refreshes [data/discovered.json](data/discovered.json) after validation. It reads language statistics and the most recent default-branch commit. Manual presentation fields take precedence. Technologies are combined and the newer date wins. Checks reflect the last successful scan, not continuous health monitoring. Failed syncs leave the last deployed catalog intact.
- An owner push to main runs tests, ESLint, validation, TypeScript and Vite before deploying dist via GitHub Pages. For a new installation select GitHub Actions as the Pages source. The workflow uses GitHub's temporary scoped credentials. No client token is required.

## Local development

Use Node.js 24. The production preview includes the service worker.

```sh
npm ci
npm run dev
npm run sync
npm test
npm run lint
npm run build
npm run preview
```

Arabic typography uses [Alexandria](public/Alexandria.txt). English typography uses [Manrope](public/Manrope.txt). Both are locally bundled. The identity combines a folded S, registration marks and a four-plate print illustration.

---

<img src="public/mark.svg" width="26" alt="Saif Studio"> Designed &amp; Developed by Saif S. Seead · [GitHub](https://github.com/Saif97o)
