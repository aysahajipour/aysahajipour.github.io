/**
 * Skill catalogue for the «از رابط تا سرور» section.
 * Every skill comes from the published resume. Texts are written for a
 * visitor who has never coded: `what` says what it is, `like` gives an
 * everyday comparison, `used` (optional) names where it was used for real.
 * All strings are { fa, en } so more locales can be added later.
 */
export type Text = { fa: string; en: string; fr?: string; ar?: string };
export type Skill = { name: string; kind: Text; what: Text; like: Text; used?: Text };
export type SkillGroup = {
  n: string;
  eyebrow: string;
  title: Text;
  detail: Text;
  skills: Skill[];
};

const t = (fa: string, en: string): Text => ({ fa, en });

export const skillGroups: SkillGroup[] = [
  {
    n: "01",
    eyebrow: "FRONTEND & UI",
    title: t("رابط کاربری و سایت اختصاصی", "Interfaces and custom websites"),
    detail: t("همان بخشی که کاربر می‌بیند و لمس می‌کند؛ از سایت معرفی تا فروشگاه و پنل مدیریت، در موبایل و دسکتاپ.", "Everything a visitor sees and touches, from a landing page to a shop or admin panel, on phone and desktop."),
    skills: [
      { name: "HTML", kind: t("ساختار صفحه", "Page structure"), what: t("زبانی که می‌گوید در صفحه چه چیزی هست: تیتر، متن، عکس، دکمه.", "The language that says what is on a page: headings, text, images, buttons."), like: t("مثل اسکلت یک ساختمان؛ هنوز رنگ و دکور ندارد ولی همه‌چیز سر جایش است.", "Like the frame of a building: no paint yet, but everything is in place.") },
      { name: "CSS", kind: t("ظاهر و چیدمان", "Look and layout"), what: t("رنگ، فونت، فاصله‌ها و چیدمان صفحه را تعیین می‌کند و کاری می‌کند سایت در هر اندازه‌ای درست دیده شود.", "Sets colours, fonts, spacing and layout, and makes the site look right at any screen size."), like: t("مثل طراحی داخلی و نقاشی همان ساختمان.", "Like the interior design and paint of that building.") },
      { name: "JavaScript", kind: t("زبان برنامه‌نویسی وب", "Language of the web"), what: t("زبانی که صفحه را زنده می‌کند: باز و بسته شدن منو، فرم‌ها، انیمیشن و هر واکنشی به کلیک.", "The language that makes a page come alive: menus, forms, animations, anything that reacts to a click."), like: t("مثل سیم‌کشی برق ساختمان؛ کلید را می‌زنی و چراغ روشن می‌شود.", "Like a building's wiring: flip the switch and the light comes on.") },
      { name: "TypeScript", kind: t("جاوااسکریپتِ دقیق‌تر", "Safer JavaScript"), what: t("همان JavaScript با قوانین دقیق‌تر؛ بسیاری از اشتباه‌ها را پیش از رسیدن به کاربر پیدا می‌کند.", "JavaScript with stricter rules, so many mistakes are caught before a user ever sees them."), like: t("مثل غلط‌گیر املایی که قبل از ارسال نامه خطاها را نشان می‌دهد.", "Like a spell-checker that flags errors before you send the letter."), used: t("رابط VitMeet و همین سایت", "VitMeet's interface and this site") },
      { name: "React", kind: t("کتابخانهٔ رابط کاربری", "UI library"), what: t("ابزاری برای ساختن رابط از قطعه‌های قابل استفادهٔ دوباره؛ صفحه بدون بارگذاری مجدد به کاربر پاسخ می‌دهد.", "A tool for building interfaces from reusable pieces; the page responds without reloading."), like: t("مثل لگو؛ هر قطعه یک بار ساخته می‌شود و هر جا لازم بود دوباره به کار می‌رود.", "Like Lego: build a piece once, reuse it wherever you need it."), used: t("اپلیکیشن، پنل مدیریت و پنل پایش VitMeet", "VitMeet app, admin and monitoring panels") },
      { name: "Next.js", kind: t("چارچوب سایت", "Website framework"), what: t("چارچوبی بر پایهٔ React که سایت را سریع بارگذاری می‌کند و برای موتورهای جست‌وجو قابل فهم‌تر می‌سازد.", "A React-based framework that makes sites load fast and easier for search engines to read."), like: t("مثل خانهٔ پیش‌ساخته با لوله‌کشی و برق آماده؛ فقط طراحی را اضافه می‌کنی.", "Like a prefab house with plumbing and wiring done; you add the design."), used: t("همین سایت", "This website") },
    ],
  },
  {
    n: "02",
    eyebrow: "BACKEND & API",
    title: t("منطق محصول و اتصال سرویس‌ها", "Product logic and connected services"),
    detail: t("پشت صحنهٔ هر محصول: حساب کاربری، پرداخت، ذخیرهٔ اطلاعات و گفت‌وگوی سرویس‌ها با هم.", "The back room of every product: accounts, payments, stored data and services talking to each other."),
    skills: [
      { name: "C#", kind: t("زبان برنامه‌نویسی", "Programming language"), what: t("زبان مایکروسافت برای ساخت سرویس‌های بزرگ، پایدار و سریع.", "Microsoft's language for large, stable, fast services."), like: t("مثل زبان رسمی یک شرکت بزرگ؛ دقیق و قاعده‌مند.", "Like a large company's formal language: precise and well structured.") },
      { name: "ASP.NET Core", kind: t("چارچوب بک‌اند", "Backend framework"), what: t("چارچوبی برای ساخت سرور و API با C#؛ برای سرویس‌هایی که باید زیر بار زیاد هم پایدار بمانند.", "A framework for building servers and APIs in C#, for services that must stay solid under heavy load."), like: t("مثل آشپزخانهٔ صنعتی یک رستوران پرمشتری.", "Like the industrial kitchen of a busy restaurant."), used: t("درگاه هوش مصنوعی (AI Inference Gateway)", "AI Inference Gateway") },
      { name: "Python", kind: t("زبان برنامه‌نویسی", "Programming language"), what: t("زبانی ساده‌خوان و همه‌کاره؛ زبان اصلی هوش مصنوعی، پردازش داده و خودکارسازی.", "An easy-to-read, all-purpose language; the main language of AI, data work and automation."), like: t("مثل چاقوی سوئیسی؛ تقریباً برای هر کاری یک ابزار دارد.", "Like a Swiss army knife: there is a tool for almost everything."), used: t("ابزار سنجش مدل‌های زبانی", "LLM Benchmark Framework") },
      { name: "FastAPI", kind: t("چارچوب API پایتون", "Python API framework"), what: t("ساخت سریع API با پایتون، همراه مستندات خودکار.", "Builds Python APIs quickly, with documentation generated automatically."), like: t("مثل باجه‌ای که سریع جواب می‌دهد و فهرست خدماتش را روی دیوار زده.", "Like a service desk that answers fast and has its menu posted on the wall.") },
      { name: "Flask", kind: t("چارچوب سبک پایتون", "Lightweight Python framework"), what: t("چارچوبی کوچک و ساده برای سرویس‌های سبک و نمونه‌های اولیه.", "A small, simple framework for light services and prototypes."), like: t("مثل یک کافهٔ کوچک؛ منوی کوتاه ولی سریع راه می‌افتد.", "Like a small café: short menu, opens fast.") },
      { name: "Go", kind: t("زبان برنامه‌نویسی", "Programming language"), what: t("زبان گوگل برای سرویس‌های سریع و کم‌مصرف که هم‌زمان کارهای زیادی را انجام می‌دهند.", "Google's language for fast, lean services that do many things at once."), like: t("مثل پیک موتوری؛ سبک، سریع و هم‌زمان چند سفارش را می‌برد.", "Like a motorbike courier: light, quick, carrying several orders at once."), used: t("API بازارگاه AsllMarket", "AsllMarket's API") },
      { name: "Node.js", kind: t("JavaScript در سرور", "JavaScript on the server"), what: t("اجرای JavaScript روی سرور؛ برای API، اعلان‌ها و اتصال سرویس‌ها.", "Runs JavaScript on the server, for APIs, notifications and connecting services."), like: t("مثل اینکه همان زبانِ ویترین را در انبار هم استفاده کنی.", "Like using the shop-window language in the warehouse too.") },
      { name: "REST API", kind: t("زبان گفت‌وگوی نرم‌افزارها", "How software talks"), what: t("قراردادی برای اینکه اپلیکیشن، سایت و سرویس‌های دیگر با سرور حرف بزنند و داده بگیرند یا بفرستند.", "A shared contract that lets apps, sites and other services ask a server for data or send it."), like: t("مثل گارسون؛ سفارش را از میز می‌گیرد، به آشپزخانه می‌برد و غذا را برمی‌گرداند.", "Like a waiter: takes the order to the kitchen and brings the food back.") },
      { name: "JWT / OAuth", kind: t("ورود امن", "Secure sign-in"), what: t("روش‌های استاندارد برای ورود کاربر، «ورود با گوگل» و ورود با ایمیل، بدون نگه‌داشتن ناامن رمزها.", "Standard ways to sign users in, including “Sign in with Google” and email sign-in, without handling passwords unsafely."), like: t("مثل کارت ورود هتل؛ فقط درهایی را باز می‌کند که اجازه داری و تاریخ انقضا دارد.", "Like a hotel key card: opens only your doors, and it expires.") },
      { name: "Payment Gateways", kind: t("درگاه پرداخت", "Online payments"), what: t("اتصال سایت به درگاه بانکی یا سرویس پرداخت تا مشتری آنلاین پول بدهد و سفارش ثبت شود.", "Connecting a site to a bank or payment service so customers can pay online and orders get recorded."), like: t("مثل کارتخوان صندوق فروشگاه، ولی روی سایت.", "Like the card reader at a shop's checkout, but on the website."), used: t("پرداخت امانی AsllMarket", "AsllMarket's escrow payments") },
    ],
  },
  {
    n: "03",
    eyebrow: "AI & LLM",
    title: t("هوش مصنوعیِ کاربردی", "Practical AI"),
    detail: t("چت‌بات، دستیار و جست‌وجویی که به دادهٔ واقعی کسب‌وکار تکیه کند؛ روی سرویس‌های آماده یا سرور اختصاصی.", "Chatbots, assistants and search that rely on a business's real data, on hosted models or private servers."),
    skills: [
      { name: "LLM", kind: t("مدل زبانی بزرگ", "Large language model"), what: t("همان فناوری پشت ChatGPT و Claude: متن را می‌فهمد، می‌نویسد، خلاصه و ترجمه می‌کند.", "The technology behind ChatGPT and Claude: it reads, writes, summarises and translates text."), like: t("مثل دستیاری که میلیون‌ها کتاب خوانده و فوری جواب می‌دهد.", "Like an assistant who has read millions of books and answers instantly."), used: t("ترجمهٔ خودکار AsllMarket", "AsllMarket's automatic translation") },
      { name: "OpenAI / Claude APIs", kind: t("اتصال به مدل‌های آماده", "Hosted AI models"), what: t("وصل‌کردن محصول به مدل‌های OpenAI، Claude یا مدل‌های متن‌باز تا قابلیت هوشمند بدون ساخت مدل اضافه شود.", "Connecting a product to OpenAI, Claude or open models to add AI features without training one."), like: t("مثل اجاره‌کردن یک متخصص به‌جای استخدام تمام‌وقت.", "Like hiring an expert by the hour instead of full time.") },
      { name: "vLLM", kind: t("اجرای مدل روی سرور خودمان", "Self-hosted model serving"), what: t("نرم‌افزاری که مدل‌های زبانی را روی سرور اختصاصی (GPU) سریع و ارزان اجرا می‌کند؛ داده از سازمان بیرون نمی‌رود.", "Software that runs language models fast and cheaply on your own GPU servers, so data never leaves."), like: t("مثل داشتن آشپزخانهٔ خودت به‌جای سفارش از بیرون؛ کنترل کامل و هزینهٔ کمتر در حجم بالا.", "Like having your own kitchen instead of ordering in: full control, lower cost at volume."), used: t("درگاه هوش مصنوعی و VitMeet", "AI Inference Gateway and VitMeet") },
      { name: "OpenAI-compatible Gateway", kind: t("درگاه یکپارچهٔ هوش مصنوعی", "Unified AI gateway"), what: t("یک در ورودی واحد جلوی مدل‌ها؛ برنامه‌هایی که برای OpenAI نوشته شده‌اند بدون تغییر کد روی مدل‌های خودمان کار می‌کنند.", "One front door for many models; apps written for OpenAI work on self-hosted models with no code changes."), like: t("مثل پریز همه‌کاره که هر دوشاخه‌ای را می‌پذیرد.", "Like a universal socket that accepts any plug."), used: t("AI Inference Gateway", "AI Inference Gateway") },
      { name: "RAG", kind: t("پاسخ از روی اسناد شما", "Answers from your documents"), what: t("روشی که هوش مصنوعی پیش از جواب‌دادن، اسناد واقعی شرکت را جست‌وجو می‌کند تا جواب درست و مستند بدهد.", "A method where the AI first searches your real documents, so its answers are grounded and accurate."), like: t("مثل امتحان کتاب‌باز؛ به‌جای حدس، اول کتاب را ورق می‌زند.", "Like an open-book exam: it checks the book instead of guessing.") },
      { name: "Embeddings", kind: t("تبدیل معنا به عدد", "Meaning as numbers"), what: t("تبدیل متن به عدد به شکلی که جمله‌های هم‌معنی کنار هم قرار بگیرند، حتی با کلمات متفاوت.", "Turning text into numbers so sentences with similar meaning sit close together, even with different words."), like: t("مثل قفسه‌بندی کتابخانه بر اساس موضوع، نه حروف الفبا.", "Like shelving a library by topic instead of alphabetically.") },
      { name: "Vector Search", kind: t("جست‌وجوی معنایی", "Semantic search"), what: t("جست‌وجو بر اساس منظور کاربر، نه فقط کلمهٔ دقیق؛ «کفش ورزشی» «کتانی» را هم پیدا می‌کند.", "Search by meaning, not exact words: “running shoes” also finds “sneakers”."), like: t("مثل فروشنده‌ای که منظورت را می‌فهمد حتی اگر اسم دقیق جنس را ندانی.", "Like a shop assistant who gets what you mean even if you don't know the product's name.") },
      { name: "Prompt Engineering", kind: t("دستوردادن درست به هوش مصنوعی", "Instructing AI well"), what: t("نوشتن دستورها و نمونه‌ها طوری که مدل جواب قابل اعتماد، در قالب درست و با لحن درست بدهد.", "Writing instructions and examples so the model answers reliably, in the right format and tone."), like: t("مثل نوشتن شرح وظایف دقیق برای یک کارمند تازه‌وارد.", "Like writing a clear job brief for a new hire.") },
      { name: "LLM Evaluation", kind: t("سنجش مدل‌ها", "Model benchmarking"), what: t("اندازه‌گیری سرعت، ظرفیت و کیفیت مدل‌ها و تنظیمات سرور تا بهترین گزینه با کمترین هزینه انتخاب شود.", "Measuring speed, capacity and quality of models and server setups to pick the best option for the cost."), like: t("مثل تست‌درایو چند خودرو پیش از خرید.", "Like test-driving several cars before buying."), used: t("LLM Benchmark Framework", "LLM Benchmark Framework") },
      { name: "AI Agents", kind: t("دستیار عمل‌کننده", "AI that takes action"), what: t("هوش مصنوعی‌ای که فقط حرف نمی‌زند؛ ابزار به کار می‌گیرد، جست‌وجو می‌کند و چند قدم کار را خودش انجام می‌دهد.", "AI that doesn't just talk: it uses tools, searches and completes multi-step tasks on its own."), like: t("مثل منشی‌ای که هم ایمیل را می‌خواند و هم خودش جلسه را تنظیم می‌کند.", "Like an assistant who reads the email and books the meeting too.") },
    ],
  },
  {
    n: "04",
    eyebrow: "DATA & OPERATIONS",
    title: t("داده، استقرار و نگهداری", "Data, deployment and upkeep"),
    detail: t("محصول را با پایگاه داده، سرور، استقرار و پایش به استفادهٔ واقعی می‌رسانم و بعد از انتشار هم سالم نگهش می‌دارم.", "I take products into real use with databases, servers, deployment and monitoring, and keep them healthy after launch."),
    skills: [
      { name: "SQL", kind: t("زبان پرسش از داده", "Language for data"), what: t("زبانی برای پرسیدن از پایگاه داده؛ مثلاً «فروش ماه گذشته در تهران چقدر بود؟»", "The language for asking a database questions, like “what were last month's sales in Tehran?”"), like: t("مثل حرف‌زدن با بایگان به زبانی که دقیق می‌فهمد.", "Like speaking to an archivist in a language they understand exactly.") },
      { name: "PostgreSQL", kind: t("پایگاه داده", "Database"), what: t("پایگاه دادهٔ قدرتمند و رایگان برای نگهداری منظم و امن اطلاعات: کاربران، سفارش‌ها، محصولات.", "A powerful, free database that stores information safely and in order: users, orders, products."), like: t("مثل یک بایگانی بسیار منظم که هیچ پرونده‌ای گم نمی‌شود و در چند لحظه پیدا می‌شود.", "Like a perfectly organised filing room where nothing gets lost and anything is found in seconds."), used: t("AsllMarket", "AsllMarket") },
      { name: "SQL Server", kind: t("پایگاه داده", "Database"), what: t("پایگاه دادهٔ مایکروسافت؛ رایج در سازمان‌ها و سامانه‌های مالی و اداری.", "Microsoft's database, common in companies and finance or admin systems."), like: t("همان بایگانی، در ساختمان اداری مایکروسافت.", "The same filing room, in Microsoft's office building.") },
      { name: "SQLite", kind: t("پایگاه دادهٔ سبک", "Lightweight database"), what: t("پایگاه داده‌ای در قالب یک فایل؛ برای اپ‌های موبایل، ابزارهای کوچک و نمونه‌های اولیه.", "A database in a single file, for mobile apps, small tools and prototypes."), like: t("مثل دفترچهٔ جیبی به‌جای بایگانی کامل.", "Like a pocket notebook instead of a full filing room.") },
      { name: "Redis", kind: t("حافظهٔ سریع", "Fast memory store"), what: t("ذخیرهٔ موقت فوق‌سریع داده در حافظه؛ برای سرعت‌دادن به سایت، صف کارها و محدودکردن درخواست‌های بیش از حد.", "Super-fast temporary storage in memory, to speed sites up, queue jobs and stop request floods."), like: t("مثل یادداشت چسبیِ روی مانیتور؛ چیزهای پرکاربرد دم دست است.", "Like a sticky note on your monitor: frequently used things within reach."), used: t("محدودیت درخواست در درگاه هوش مصنوعی", "Rate limiting in the AI Gateway") },
      { name: "Docker", kind: t("بسته‌بندی نرم‌افزار", "Packaging software"), what: t("برنامه را با همهٔ نیازهایش در یک بسته می‌گذارد تا روی هر سروری دقیقاً یکسان اجرا شود.", "Packs an app with everything it needs so it runs exactly the same on any server."), like: t("مثل کانتینر باربری؛ هر کشتی‌ای که باشد، محتوا دست‌نخورده می‌رسد.", "Like a shipping container: whatever the ship, the cargo arrives untouched."), used: t("همهٔ سرویس‌های VitMeet و AsllMarket", "All VitMeet and AsllMarket services") },
      { name: "Linux / VPS", kind: t("سرور", "Servers"), what: t("راه‌اندازی، امن‌سازی و نگهداری سرورهایی که سایت و سرویس‌ها روی آن‌ها شبانه‌روز روشن‌اند.", "Setting up, securing and maintaining the servers your site and services run on around the clock."), like: t("مثل مدیریت ساختمانی که مغازه‌ات در آن است؛ برق، امنیت، تعمیرات.", "Like managing the building your shop is in: power, security, repairs."), used: t("VitMeet و AsllMarket", "VitMeet and AsllMarket") },
      { name: "Nginx", kind: t("دروازهٔ ورودی سرور", "Server front door"), what: t("درخواست‌های بازدیدکننده را می‌گیرد و به سرویس درست می‌فرستد؛ با HTTPS و فشرده‌سازی.", "Receives visitors' requests and routes each to the right service, with HTTPS and compression."), like: t("مثل پذیرش هتل که هر مهمان را به اتاق درست می‌فرستد.", "Like a hotel reception desk sending each guest to the right room.") },
      { name: "Google Cloud", kind: t("سرویس ابری", "Cloud platform"), what: t("اجاره‌کردن سرور، فضای ذخیره و سرویس‌های آماده از گوگل به‌جای خرید سخت‌افزار.", "Renting servers, storage and ready-made services from Google instead of buying hardware."), like: t("مثل اجاره‌کردن انبار به‌جای ساختنش.", "Like renting a warehouse instead of building one.") },
      { name: "Prometheus", kind: t("پایش سرویس‌ها", "Monitoring"), what: t("سلامت سرویس‌ها را لحظه‌به‌لحظه می‌سنجد: سرعت، خطا، مصرف منابع؛ تا مشکل پیش از کاربر دیده شود.", "Measures service health every moment (speed, errors, resource use) so problems are seen before users notice."), like: t("مثل داشبورد خودرو با چراغ هشدار.", "Like a car dashboard with warning lights."), used: t("پنل پایش VitMeet و درگاه هوش مصنوعی", "VitMeet monitoring and the AI Gateway") },
    ],
  },
  {
    n: "05",
    eyebrow: "GROWTH & TECHNICAL SEO",
    title: t("دیده‌شدن، سنجش و انتشار", "Visibility, measurement and launch"),
    detail: t("پایهٔ فنی دیده‌شدن در گوگل، سنجش رفتار کاربر، تبلیغات و انتشار اپ در فروشگاه‌ها.", "The technical base for being found on Google, measuring visitors, running ads and publishing apps to the stores."),
    skills: [
      { name: "Technical SEO", kind: t("سئوی فنی", "Technical SEO"), what: t("آماده‌کردن سایت تا گوگل آن را راحت بخواند و درست نشان دهد: ساختار، سرعت، متادیتا، نقشهٔ سایت.", "Preparing a site so Google can read and show it properly: structure, speed, metadata, sitemap."), like: t("مثل تابلو و آدرس دقیق مغازه تا مشتری راحت پیدایش کند.", "Like a clear shop sign and exact address so customers can find you."), used: t("همین سایت", "This website") },
      { name: "Performance", kind: t("سرعت سایت", "Site speed"), what: t("کوتاه‌کردن زمان بارگذاری و روان‌کردن صفحه؛ سایت کند مشتری و رتبهٔ گوگل را از دست می‌دهد.", "Cutting load time and making pages smooth; a slow site loses customers and Google ranking."), like: t("مثل صف کوتاه در صندوق؛ کسی منتظر نمی‌ماند.", "Like a short checkout queue: nobody walks away.") },
      { name: "Accessibility", kind: t("دسترسی‌پذیری", "Accessibility"), what: t("سایت برای همه قابل استفاده باشد؛ با صفحه‌کلید، صفحه‌خوان نابینایان و رنگ‌های خوانا.", "Making a site usable by everyone: keyboard, screen readers for blind users, readable colours."), like: t("مثل رمپ ورودی کنار پله‌ها.", "Like a ramp next to the stairs.") },
      { name: "Search Console", kind: t("گزارش گوگل", "Google's report card"), what: t("ابزار گوگل برای دیدن اینکه سایت با چه جست‌وجوهایی دیده می‌شود و چه خطاهایی دارد.", "Google's tool showing which searches your site appears for and what errors it has."), like: t("مثل کارنامه‌ای که گوگل برای سایتت می‌فرستد.", "Like a report card Google sends about your site."), used: t("رشد VitMeet و AsllMarket", "Growing VitMeet and AsllMarket") },
      { name: "Google Analytics", kind: t("سنجش بازدید", "Visitor analytics"), what: t("نشان می‌دهد بازدیدکننده‌ها از کجا می‌آیند، چه می‌بینند و کجا خارج می‌شوند.", "Shows where visitors come from, what they view and where they leave."), like: t("مثل شمارندهٔ مشتری و دوربین مسیر حرکت در فروشگاه.", "Like a footfall counter and a map of how shoppers move in a store."), used: t("رشد VitMeet و AsllMarket", "Growing VitMeet and AsllMarket") },
      { name: "Google Ads", kind: t("تبلیغات گوگل", "Search ads"), what: t("نمایش آگهی در نتایج گوگل برای کسانی که دقیقاً دنبال خدمت شما هستند.", "Showing ads in Google results to people searching for exactly what you offer."), like: t("مثل بیلبورد، ولی فقط جلوی چشم کسی که دنبالش می‌گردد.", "Like a billboard shown only to people already looking for you.") },
      { name: "Telegram Ads", kind: t("تبلیغات تلگرام", "Telegram ads"), what: t("آگهی هدفمند در کانال‌های تلگرام برای رسیدن به مخاطب مشخص.", "Targeted ads in Telegram channels to reach a specific audience."), like: t("مثل آگهی در مجله‌ای که مخاطبش دقیقاً مشتری توست.", "Like an ad in a magazine whose readers are exactly your customers.") },
      { name: "App Store & Google Play", kind: t("انتشار اپ موبایل", "Publishing mobile apps"), what: t("آماده‌سازی و انتشار اپلیکیشن در اپ‌استور اپل و گوگل‌پلی، و مدیریت نسخه‌ها.", "Preparing and publishing apps on Apple's App Store and Google Play, and managing releases."), like: t("مثل گرفتن مجوز و جای قفسه در دو فروشگاه زنجیره‌ای بزرگ.", "Like getting approval and shelf space in two big retail chains."), used: t("انتشار اپ‌های DataPd", "DataPd's app releases") },
    ],
  },
  {
    n: "06",
    eyebrow: "BOTS & AUTOMATION",
    title: t("بات و خودکارسازی", "Bots and automation"),
    detail: t("کارهای تکراری را به نرم‌افزار می‌سپارم تا تیم وقتش را روی کار مهم بگذارد.", "I hand repetitive work to software so the team can spend its time on what matters."),
    skills: [
      { name: "Telegram Bots", kind: t("ربات تلگرام", "Telegram bots"), what: t("رباتی که در تلگرام سفارش می‌گیرد، به سؤال‌ها جواب می‌دهد یا اعلان می‌فرستد.", "A Telegram bot that takes orders, answers questions or sends notifications."), like: t("مثل کارمند پاسخ‌گو که شبانه‌روز در تلگرام آنلاین است.", "Like a support clerk who is online on Telegram day and night.") },
      { name: "Web Scraping", kind: t("جمع‌آوری خودکار داده", "Automated data collection"), what: t("جمع‌کردن خودکار اطلاعات عمومی از وب‌سایت‌ها، مثل قیمت‌ها یا فهرست شرکت‌ها، به‌جای کپی دستی.", "Automatically gathering public information from websites, like prices or company lists, instead of copying by hand."), like: t("مثل دستیاری که هزار صفحه را می‌خواند و خلاصه‌اش را در جدول می‌دهد.", "Like an assistant who reads a thousand pages and hands you a spreadsheet.") },
      { name: "Data Enrichment", kind: t("تکمیل داده", "Enriching data"), what: t("کامل‌کردن فهرست‌ها با اطلاعات تکمیلی، مثل حوزهٔ کاری یا راه ارتباط یک شرکت.", "Filling in lists with extra details, such as a company's industry or contact route."), like: t("مثل تکمیل دفترچه تلفن با آدرس و شغل هر نفر.", "Like adding addresses and jobs to a phone book.") },
      { name: "Process Automation", kind: t("خودکارسازی فرایند", "Process automation"), what: t("وصل‌کردن ابزارها به هم تا کارهایی مثل گزارش، ایمیل یا به‌روزرسانی جدول خودکار انجام شوند.", "Linking tools so tasks like reports, emails or sheet updates happen on their own."), like: t("مثل ماشین ظرف‌شویی؛ یک بار تنظیم می‌کنی، هر روز کار می‌کند.", "Like a dishwasher: set it once, it works every day.") },
    ],
  },
];

export const allSkills = skillGroups.flatMap(g => g.skills.map(s => ({ ...s, group: g.n })));

import type { Locale } from "@/i18n/config";
export type { Locale };
/** Pick the string for a locale; fr/ar fall back to English, anything missing to Persian. */
export const pick = (x: Text, locale: Locale = "fa") => x[locale] ?? (locale === "fa" ? x.fa : x.en) ?? x.fa;

/** UI labels of the skills section. */
export const skillsUi = {
  label: t("— توانایی‌ها", "— Skills"),
  kicker: t("از رابط کاربری تا زیرساخت", "From interface to infrastructure"),
  titleA: t("از رابط تا سرور، ", "From interface to server, "),
  titleB: t("دست‌به‌کد.", "hands on."),
  intro: t("در پروژه‌های واقعی با این ابزارها کار کرده‌ام. لازم نیست برنامه‌نویس باشی: روی هر نام بزن تا به زبان ساده بگویم چیست و به چه دردی می‌خورد.", "I have used these tools on real projects. No coding background needed: tap any name for a plain explanation of what it is and why it matters."),
  statsLabel: t("خلاصهٔ مهارت‌ها", "Skills at a glance"),
  statSkills: t("مهارت و ابزار", "skills and tools"),
  statAreas: t("حوزهٔ تخصصی", "areas"),
  statLive: t("محصول در حال اجرا", "live products"),
  statLangs: t("زبان‌های همکاری", "working languages"),
  hint: t("روی یکی از نام‌ها بزن ↑", "Tap a name above ↑"),
  usedIn: t("در کار واقعی:", "Used for real:"),
  glossaryTitle: t("راهنمای ساده", "Plain guide"),
  glossaryAll: t("همهٔ {n} مهارت، بدون اصطلاح فنی", "all {n} skills, no jargon"),
  search: t("جست‌وجوی مهارت", "Search skills"),
  searchPlaceholder: t("مثلاً: پایگاه داده، PostgreSQL، پرداخت…", "e.g. database, PostgreSQL, payments…"),
  filterLabel: t("فیلتر حوزه", "Filter by area"),
  all: t("همه", "All"),
  empty: t("چیزی پیدا نشد. واژهٔ دیگری امتحان کن یا مستقیم بپرس.", "Nothing found. Try another word or just ask."),
  ctaProject: t("دربارهٔ پروژه‌ات صحبت کنیم", "Let's talk about your project"),
  ctaResume: t("دیدن رزومه", "See resume"),
  botDaily: t("⏰ هر روز ۹ صبح", "⏰ Daily, 9 am"),
  botCollect: t("جمع‌آوری داده", "Collect data"),
  botDone: t("گزارش در تلگرام ✓", "Report on Telegram ✓"),
};

/** Format a number with the locale's digits. */
export const num = (n: number, locale: Locale = "fa") => n.toLocaleString(locale === "fa" ? "fa-IR" : locale === "ar" ? "ar-EG" : "en-US");
