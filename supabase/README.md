# اتصال پنل‌ها به Supabase

پنل کاربری (`/account`) و پنل مدیریت (`/admin`) بدون تنظیم در **حالت نمایشی** کار می‌کنند: اطلاعات فقط در مرورگر هر بازدیدکننده ذخیره می‌شود. برای اینکه سفارش‌های واقعی مشتری‌ها در پنل مدیریت دیده شوند:

1. در [supabase.com](https://supabase.com) یک پروژهٔ رایگان بساز.
2. **SQL Editor → New query**: محتوای `schema.sql` را بچسبان و Run بزن.
3. **Authentication → URL Configuration**: در Site URL آدرس سایت را بگذار (مثلاً `https://aysahajipour.github.io`) و `https://aysahajipour.github.io/account/` را به Redirect URLs اضافه کن.
4. (اختیاری) **Authentication → Providers → Email**: اگر تأیید ایمیل را خاموش کنی، کاربر بلافاصله بعد از ثبت‌نام وارد می‌شود.
5. **Project Settings → API**: مقدار `Project URL` و کلید `anon public` را بردار.
6. در گیت‌هاب: **Settings → Secrets and variables → Actions → Variables** دو متغیر بساز: `SUPABASE_URL` و `SUPABASE_ANON_KEY`. سپس workflow انتشار را دوباره اجرا کن.
7. در `/account` با ایمیل خودت ثبت‌نام کن، بعد در SQL Editor اجرا کن:

   ```sql
   update public.profiles set role = 'admin' where email = 'ایمیل-تو@example.com';
   ```

   حالا `/admin` همهٔ سفارش‌ها و کاربران را نشان می‌دهد.

کلید `anon` عمومی است و امنیت با Row Level Security در `schema.sql` تأمین می‌شود: هر مشتری فقط سفارش‌ها و پیام‌های خودش را می‌بیند، نمی‌تواند وضعیت یا برآورد را تغییر دهد و فقط مدیر به همه‌چیز دسترسی دارد. کلید `service_role` را هرگز در سایت یا مخزن نگذار.


## به‌روزرسانی امنیتی (یادداشت خصوصی ادمین)

اگر `schema.sql` را قبلاً اجرا کرده‌ای، نسخهٔ جدید را یک بار دیگر در SQL Editor اجرا کن. از این به بعد مشتری‌ها فقط ستون‌های عمومی سفارش را می‌بینند و «یادداشت داخلی» ادمین (admin_note) فقط از طریق تابع `admin_order_notes()` برای مدیر خوانده می‌شود. پیش از این، مشتری می‌توانست با API عمومی یادداشت داخلی سفارش خودش را بخواند.
