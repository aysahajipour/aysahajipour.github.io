# لیست کارها

کارهایی که باید خودت (یا بعداً) انجام بدهی تا سایت بیشترین مشتری را بگیرد.

## ثبت در Google Search Console
- [ ] بعد از merge شدن PR (و اگر دامنه خریدی، بعد از وصل کردن دامنه) به https://search.google.com/search-console برو و «Add property» را بزن.
- [ ] نوع «URL prefix» را انتخاب کن و آدرس سایت را وارد کن (مثلاً `https://aysahajipour.github.io/`).
- [ ] روش تأیید «HTML tag» را انتخاب کن و فقط مقدار `content` را کپی کن.
- [ ] در GitHub: Settings → Secrets and variables → Actions → Variables، متغیر `GOOGLE_SITE_VERIFICATION` را با همان مقدار بساز و workflow انتشار را دوباره اجرا کن (Actions → Deploy → Run workflow). بعد در Search Console دکمهٔ Verify را بزن.
- [ ] در بخش Sitemaps آدرس `sitemap.xml` را ثبت کن.
- [ ] با URL Inspection صفحهٔ اصلی و صفحه‌های `/work/asllmarket/` و `/work/vitmeet/` را «Request indexing» کن.
- [ ] (اختیاری) همین کار را در Bing Webmaster Tools انجام بده؛ متغیرش `BING_SITE_VERIFICATION` است. Bing منبع جست‌وجوی ChatGPT هم هست.

## نمونه‌کارها
- [x] اسکرین‌شات AsllMarket
- [ ] اسکرین‌شات VitMeet: vitmeet.ir از خارج ایران باز نمی‌شود؛ یک اسکرین‌شات ۱۶۰۰×۱۰۰۰ را WebP کن، در `public/work/vitmeet.webp` بگذار و در `src/lib/projects.ts` فیلد `image` را پر کن.
- [x] لینک VitMeet

## بعداً
- [ ] ساخت پروفایل لینکدین و گذاشتن آدرسش در متغیر `NEXT_PUBLIC_LINKEDIN_URL` (خودکار به دادهٔ ساختاری اضافه می‌شود).
- [ ] خرید دامنه و تنظیم متغیر `SITE_URL` (راهنما در README).
