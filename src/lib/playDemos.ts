/**
 * The cartoon first look of each sample site (PlayStage.tsx): four or more things to flick through,
 * one tap to choose, then a short scene that shows what the customer and the owner see.
 * Names and prices are the same as in the sample site itself (public/showcase/<slug>).
 * Pictures: public/toons/play/<slug>/<item id or step art>.webp; "self" is the character as it stands on the stage.
 */
export type PlayItem = { id: string; name: string; desc: string; price?: number; line: string; tone: Tone };
export type PlayDemo = {
  slug: string;
  tab: string;
  /** What this kind of site does for its visitors, in two or three words. */
  does: string;
  brand: string;
  /** Adds the thing in the middle. */
  add: string;
  /** Sends the choice. */
  send: string;
  /** Several things can be chosen (a tray, a basket); otherwise the last one counts. */
  many?: boolean;
  unit?: string;
  items: PlayItem[];
  /** What the character says when something is chosen. */
  cheers: [string, string];
  steps: { label: string; title: string; text: string; art: string }[];
  /** The message that reaches the owner's phone. */
  owner: string;
};

/** Pairs of the site's own colours for the ground behind each thing. */
export const tones = {
  rose: ["#ff7ac3", "#7c4dff"],
  violet: ["#b794ff", "#d13a8e"],
  blue: ["#8ea2ff", "#7c4dff"],
  mint: ["#6ff2c0", "#2f8fe0"],
  pink: ["#ff9ed4", "#5b6bff"],
  ice: ["#5ad7ff", "#4c63ff"],
} as const;
export type Tone = keyof typeof tones;

export const playDemos: PlayDemo[] = [
  {
    slug: "clinic", tab: "کلینیک", does: "نوبت آنلاین", brand: "سوسن", add: "همین را می‌خواهم", send: "نوبت بگیر",
    items: [
      { id: "heart", name: "نوار قلب و ویزیت", desc: "متخصص قلب، با جواب در همان جلسه.", price: 1250000, tone: "rose", line: "بگذار ببینم دلت برای چه کسی تندتر می‌زند!" },
      { id: "tooth", name: "جرم‌گیری دندان", desc: "تمیز، آرام و بدون درد.", price: 900000, tone: "ice", line: "قول می‌دهم فقط صدایش ترسناک است." },
      { id: "lab", name: "چکاپ سالانه", desc: "آزمایش کامل و یک گفت‌وگوی بی‌عجله.", price: 1400000, tone: "violet", line: "سالی یک بار. ماشینت را هم بیشتر سرویس می‌کنی!" },
      { id: "pressure", name: "دیابت و فشار خون", desc: "پیگیری منظم با پزشک داخلی.", price: 600000, tone: "mint", line: "نمکدان را آرام بگذار روی میز. آفرین." },
    ],
    cheers: ["انتخاب خوبی بود. نفس عمیق بکش.", "عالی، گوشی‌ام را برمی‌دارم."],
    steps: [
      { label: "ثبت نوبت", title: "نوبتت ثبت شد", text: "بدون تلفن و بدون پشت خط ماندن.", art: "self" },
      { label: "یادآوری", title: "یادت می‌اندازیم", text: "یک روز قبل، پیامک می‌رسد.", art: "calendar" },
      { label: "ویزیت", title: "حالت خوب است!", text: "سر ساعت خودت، بدون صف.", art: "win" },
    ],
    owner: "نوبت تازه ثبت شد",
  },
  {
    slug: "shop", tab: "فروشگاه", does: "سبد خرید", brand: "آبسنگ", add: "بنداز توی سبد", send: "خرید کن", many: true, unit: "کالا",
    items: [
      { id: "serum", name: "سرم هیالورونیک", desc: "سه‌وزنه، برای پوست تشنه.", price: 760000, tone: "ice", line: "دو قطره کافی است. نه، دو قطره، نه نصف شیشه!" },
      { id: "cream", name: "کرم آبرسان روزانه", desc: "سبک، با SPF ۳۰.", price: 1150000, tone: "pink", line: "صبح که بزنی، آینه هم سلام می‌کند." },
      { id: "gel", name: "ژل گل‌محمدی", desc: "شست‌وشوی ملایم صورت.", price: 520000, tone: "rose", line: "بویش را اگر می‌شد از صفحه رد می‌کردم." },
      { id: "mask", name: "ماسک زعفران و گلاب", desc: "ده دقیقه آرامش در خانه.", price: 870000, tone: "violet", line: "ده دقیقه بنشین. گوشی هم ممنوع!" },
    ],
    cheers: ["گرفتمش! دارم جعبه می‌آورم.", "این یکی همیشه زود تمام می‌شود!"],
    steps: [
      { label: "بسته‌بندی", title: "دارم بسته‌بندی می‌کنم", text: "با روبان، چون لیاقتش را داری.", art: "act" },
      { label: "ارسال", title: "بسته راه افتاد", text: "کد پیگیری‌اش هم برایت پیامک شد.", art: "self" },
      { label: "تحویل", title: "رسید دم در", text: "مبارک باشد!", art: "win" },
    ],
    owner: "یک خرید تازه داری",
  },
  {
    slug: "restaurant", tab: "رستوران", does: "منو و سفارش", brand: "ترنج", add: "بگذار توی سینی", send: "سفارش بده", many: true, unit: "قلم",
    items: [
      { id: "kebab", name: "چلوکباب ترنج", desc: "کوبیده روی زغال، پلوی زعفرانی و گوجه‌ی کبابی.", price: 485000, tone: "rose", line: "این یکی امضای من است. سبیلم را هم با همین پُز می‌دهم!" },
      { id: "fesenjan", name: "فسنجان گیلانی", desc: "مرغ در سس گردو و رب انار.", price: 520000, tone: "violet", line: "چهار ساعت آرام پخته. گردو عجله دوست ندارد." },
      { id: "tahchin", name: "ته‌چین مرغ", desc: "برنج زعفرانی، ماست و مرغ؛ طلایی و ترد.", price: 460000, tone: "blue", line: "صدای تردی‌اش را از آن سر سالن می‌شنوی." },
      { id: "salad", name: "سالاد شیرازی", desc: "خیار و گوجه‌ی ریز، پیاز و آب‌غوره.", price: 165000, tone: "mint", line: "ریز خرد کرده‌ام. خیلی ریز. مچم درد گرفت." },
      { id: "icecream", name: "بستنی زعفرانی", desc: "شیر محلی، زعفران قائنات، خامه و پسته.", price: 195000, tone: "pink", line: "برای دسر همیشه جا هست. این قانون آشپزخانه است." },
      { id: "doogh", name: "دوغ محلی", desc: "با نعنای تازه و گل‌محمدی.", price: 75000, tone: "ice", line: "بعد از کباب، فقط دوغ. بحث هم نکن." },
    ],
    cheers: ["به‌به، سلیقه! رفت روی آتش.", "دست گذاشتی روی خوبش!"],
    steps: [
      { label: "پخت", title: "آشپز دست‌به‌کار شد", text: "بویش تا سر خیابان رفته.", art: "act" },
      { label: "در راه", title: "پیک راه افتاد", text: "سینی‌ات محکم بسته شده.", art: "go" },
      { label: "رسید", title: "زنگ در را زدیم", text: "نوش جان!", art: "win" },
    ],
    owner: "سفارش تازه رسید",
  },
  {
    slug: "interior", tab: "طراحی داخلی", does: "برآورد هزینه", brand: "کاشانه", add: "این سبک من است", send: "برآورد بگیر",
    items: [
      { id: "minimal", name: "مینیمال گرم", desc: "چوب روشن، نور نرم و جای خالی.", tone: "pink", line: "وسایل کم، نفس بیشتر." },
      { id: "earth", name: "مدیترانه‌ای خاکی", desc: "طاق، گچ و سفال.", tone: "rose", line: "یک گلدان این گوشه... آهان، همان جا!" },
      { id: "persian", name: "ایرانی معاصر", desc: "ارسی و فرش، کنار مبل امروزی.", tone: "violet", line: "فرش مادربزرگ بالاخره ستاره شد." },
      { id: "classic", name: "مدرن کلاسیک", desc: "قاب‌بندی دیوار و لوستر.", tone: "ice", line: "لوستر را ببین، ولی زیرش نایست!" },
    ],
    cheers: ["قابش را توی ذهنم دیدم!", "متر و مدادم را برداشتم."],
    steps: [
      { label: "طرح", title: "دارم طرحش را می‌کشم", text: "هزینه و زمان هم کنارش می‌آید.", art: "self" },
      { label: "اجرا", title: "دست‌به‌کار شدیم", text: "گرد و خاکش با ما.", art: "paint" },
      { label: "تحویل", title: "خانه‌ات آماده است", text: "بفرما، بنشین!", art: "win" },
    ],
    owner: "درخواست برآورد تازه",
  },
  {
    slug: "hotel", tab: "هتل", does: "رزرو اتاق", brand: "بادگیر", add: "همین اتاق", send: "رزرو کن",
    items: [
      { id: "clay", name: "حجره‌ی کاهگلی", desc: "خنک، ساده و آرام؛ هر شب.", price: 3800000, tone: "rose", line: "دیوارش کاهگل است، خوابش مخمل." },
      { id: "orosi", name: "اتاق ارسی", desc: "نور رنگی پنجره‌ها؛ هر شب.", price: 4900000, tone: "violet", line: "صبح با رنگین‌کمان بیدار می‌شوی." },
      { id: "tower", name: "سوئیت بادگیر", desc: "باد خنک کویر بالای تختت؛ هر شب.", price: 6400000, tone: "ice", line: "کولرش هفتصد سال است خراب نشده!" },
      { id: "porch", name: "خانه‌ی ایوان", desc: "حیاط، حوض و ستاره‌ها؛ هر شب.", price: 11500000, tone: "blue", line: "ستاره‌ها جزو صبحانه حساب نمی‌شوند." },
    ],
    cheers: ["چمدان‌ها را بده به من!", "بهترین بالش را برایت کنار گذاشتم."],
    steps: [
      { label: "رزرو", title: "اتاقت رزرو شد", text: "چمدان‌ها با من، تو فقط بیا.", art: "self" },
      { label: "ورود", title: "کلید اتاقت", text: "بدون فرم و بدون معطلی.", art: "desk" },
      { label: "اقامت", title: "خوش بگذرد!", text: "چای زیر ستاره‌ها حاضر است.", art: "win" },
    ],
    owner: "یک رزرو تازه داری",
  },
  {
    slug: "fitness", tab: "باشگاه", does: "برنامه‌ی تمرین", brand: "تمپو", add: "همین هدف من است", send: "برنامه‌ام را بساز",
    items: [
      { id: "power", name: "برنامه‌ی قدرت", desc: "پایین‌تنه و بالاتنه، سه روز در هفته.", tone: "violet", line: "این دمبل‌ها سبک‌اند. برای من!" },
      { id: "run", name: "برنامه‌ی استقامت", desc: "دویدن آرام تا دویدن بلند.", tone: "ice", line: "آهسته شروع کن. خیلی آهسته. حالا بدو!" },
      { id: "start", name: "برنامه‌ی پایه", desc: "تمام بدن، سبک؛ برای شروع.", tone: "mint", line: "از شنبه؟ نه رفیق، از همین الان." },
      { id: "stretch", name: "انعطاف و کشش", desc: "بیست دقیقه در خانه.", tone: "pink", line: "دستت به پنجه‌ی پایت نمی‌رسد؟ هنوز!" },
    ],
    cheers: ["همین است! بزن قدش.", "عرقش با تو، برنامه‌اش با من."],
    steps: [
      { label: "برنامه", title: "برنامه‌ات آماده شد", text: "به اندازه‌ی خودت، نه کپی دیگران.", art: "act" },
      { label: "تمرین", title: "یکی دیگر، یکی دیگر!", text: "هر هفته با هم مرور می‌کنیم.", art: "self" },
      { label: "نتیجه", title: "دیدی شد؟", text: "رکورد خودت را زدی!", art: "win" },
    ],
    owner: "شاگرد تازه داری",
  },
  {
    slug: "education", tab: "آموزشگاه", does: "ثبت‌نام دوره", brand: "پویش", add: "این دوره را می‌خواهم", send: "ثبت‌نام کن",
    items: [
      { id: "english", name: "مکالمه‌ی انگلیسی", desc: "کلاس هشت‌نفره، سطح متوسط.", price: 5200000, tone: "ice", line: "اشتباه کن! بلند هم اشتباه کن!" },
      { id: "ielts", name: "آیلتس فشرده", desc: "آکادمیک، با آزمون آزمایشی.", price: 9800000, tone: "violet", line: "سوار شو، می‌رویم نمره‌ی هفت." },
      { id: "german", name: "آلمانی از صفر", desc: "الفبا تا اولین گفت‌وگو.", price: 6200000, tone: "rose", line: "کلمه‌هایش بلند است، صبر من بلندتر." },
      { id: "kids", name: "بازی‌سازی کودکان", desc: "با اسکرچ، از هشت سالگی.", price: 3900000, tone: "mint", line: "بالاخره بازی کردن مشق شب شد!" },
    ],
    cheers: ["آفرین! ردیف اول مال تو.", "یک گچ تازه برداشتم!"],
    steps: [
      { label: "ثبت‌نام", title: "اسمت در کلاس است", text: "پیش از شروع، پیامک می‌آید.", art: "act" },
      { label: "کلاس", title: "کلاس شروع شد", text: "هشت نفر، نه بیشتر.", art: "self" },
      { label: "مدرک", title: "قبول شدی!", text: "کلاهت را بنداز هوا.", art: "win" },
    ],
    owner: "هنرجوی تازه داری",
  },
  {
    slug: "law", tab: "وکالت", does: "وقت مشاوره", brand: "دادآور", add: "موضوع من همین است", send: "وقت مشاوره بگیر",
    items: [
      { id: "property", name: "دعوای ملکی", desc: "سند، تخلیه و اجاره‌بها.", tone: "blue", line: "اول امضا نکن. دوم هم امضا نکن!" },
      { id: "contract", name: "قرارداد و تجارت", desc: "تنظیم یا بازبینی، پیش از امضا.", tone: "violet", line: "ریزنوشته‌ها را من می‌خوانم. با لذت." },
      { id: "family", name: "خانواده", desc: "توافق، حضانت و مهریه؛ محترمانه.", tone: "rose", line: "آرام و محترمانه حلش می‌کنیم." },
      { id: "company", name: "ثبت شرکت", desc: "از اسم تا روزنامه‌ی رسمی.", tone: "ice", line: "اسم شرکت با تو، دوندگی‌اش با من." },
    ],
    cheers: ["فهمیدم. کیفم را برداشتم.", "خیالت راحت، پرونده را باز کردم."],
    steps: [
      { label: "درخواست", title: "دارم پرونده را می‌خوانم", text: "کلمه به کلمه، با ذره‌بین.", art: "act" },
      { label: "مشاوره", title: "بنشینیم حرف بزنیم", text: "وقت جلسه‌ات پیامک شد.", art: "self" },
      { label: "نتیجه", title: "راهت روشن شد", text: "حالا می‌دانی کجا ایستاده‌ای.", art: "win" },
    ],
    owner: "درخواست مشاوره‌ی تازه",
  },
  {
    slug: "beauty", tab: "سالن زیبایی", does: "رزرو نوبت", brand: "ماه‌بانو", add: "همین را می‌خواهم", send: "نوبت بگیر", many: true, unit: "خدمت",
    items: [
      { id: "hair", name: "بالیاژ و لایت", desc: "رنگ نرم و طبیعی، بدون عجله.", price: 4800000, tone: "violet", line: "موهایم را ببین؛ من تبلیغ متحرک خودم هستم!" },
      { id: "nails", name: "لاک ژل دست", desc: "ژل ماندگار با رنگ‌های نود و گلی.", price: 650000, tone: "rose", line: "تا دو هفته ظرف‌ها با کس دیگری است." },
      { id: "facial", name: "فیشیال آبرسان", desc: "پوست تازه در یک ساعت.", price: 1450000, tone: "ice", line: "چشم‌هایت را ببند، باقی‌اش با من." },
      { id: "spa", name: "ماساژ سنگ داغ", desc: "نور شمع و یک ساعت سکوت.", price: 1950000, tone: "pink", line: "اگر خوابت برد، تعریف حساب می‌کنم." },
    ],
    cheers: ["سلیقه‌ات را دوست دارم!", "صندلی‌ات را آماده می‌کنم."],
    steps: [
      { label: "ثبت نوبت", title: "وقتت رزرو شد", text: "با همان کسی که دوست داری.", art: "self" },
      { label: "آماده‌سازی", title: "همه‌چیز آماده است", text: "حوله‌ی گرم و چای هم داریم.", art: "chair" },
      { label: "پایان", title: "به‌به، چه شدی!", text: "حالا نوبت عکس گرفتن است.", art: "win" },
    ],
    owner: "نوبت تازه ثبت شد",
  },
  {
    slug: "realestate", tab: "املاک", does: "جست‌وجوی ملک", brand: "بام‌نگار", add: "این را نشانم بده", send: "وقت بازدید بگیر",
    items: [
      { id: "tower", name: "آپارتمان برج‌باغ", desc: "۱۸۰ متر، طبقه‌ی دهم.", tone: "blue", line: "از پنجره‌اش ترافیک هم قشنگ است!" },
      { id: "villa", name: "ویلای ساحلی", desc: "سنگ و چوب، میان درختان زیتون.", tone: "ice", line: "صدای موج رایگان است، روی قیمت نیست." },
      { id: "penthouse", name: "پنت‌هاوس با تراس", desc: "۲۴۰ متر، با جکوزی رو به شهر.", tone: "violet", line: "همسایه‌ی بالایی نداری. فقط ماه." },
      { id: "garden", name: "باغ‌ویلا", desc: "۱٬۲۰۰ متر، با چشمه‌ی دائمی.", tone: "mint", line: "درخت گردویش از من خوش‌قول‌تر است." },
    ],
    cheers: ["چشمت خوب خانه را می‌گیرد!", "کلیدش همین جا توی جیبم است."],
    steps: [
      { label: "درخواست", title: "درخواستت رسید", text: "سند و پایان‌کارش را هم آماده می‌کنم.", art: "self" },
      { label: "بازدید", title: "بفرما داخل", text: "کفش‌هایت را هم درنیاور.", art: "door" },
      { label: "کلید", title: "کلید مال تو", text: "مبارک خانه‌ی تازه‌ات!", art: "win" },
    ],
    owner: "یک نفر بازدید می‌خواهد",
  },
];

export const playBySlug = (slug: string) => playDemos.find(d => d.slug === slug) ?? playDemos[0];
export const playPic = (slug: string, id: string) => (id === "self" ? `/toons/${slug}-0.webp` : `/toons/play/${slug}/${id}.webp`);
