/**
 * Starter packages with "from" prices, shown on every home page. Three tiers
 * that build on each other (each includes everything in the one before), plus
 * specialised work quoted after review.
 *
 * Prices are set in Toman (fromToman). Visitors can switch to US dollars; the
 * dollar price is fromToman / TOMAN_PER_USD, rounded to $5, so update that one
 * number when the exchange rate moves. The Persian page starts in Toman, the
 * others in dollars. Prices are starting points: the final quote is fixed
 * before work starts.
 */
import type { Locale } from "@/i18n";

export type PackageLocale = Locale;

/** Exchange rate used to show dollar prices (Toman per 1 USD). The budgets in src/i18n/words/panel.json name them too (a test compares). */
export const TOMAN_PER_USD = 300_000;

export type Currency = "usd" | "irt";
export const defaultCurrency = (lang: Locale): Currency => (lang === "fa" ? "irt" : "usd");

export type PackageId = "landing" | "business" | "platform";

/** Starting prices in Toman, shared by every language. */
export const tierPrices: Record<PackageId, number> = {
  landing: 40_000_000,
  business: 80_000_000,
  platform: 120_000_000,
};

/** Dollar price of a tier, rounded to the nearest $5. */
export const usdOf = (id: PackageId) => Math.round(tierPrices[id] / TOMAN_PER_USD / 5) * 5;

export type StarterPackage = {
  id: PackageId;
  name: string;
  /** Delivery time, or how the quote is made. */
  time: string;
  summary: string;
  /** First line, "Everything in …", for tiers that build on the previous one. */
  base?: string;
  includes: string[];
  /** Highlighted as the recommended tier. */
  featured?: boolean;
};

type PackagesCopy = {
  label: string;
  titleA: string;
  titleB: string;
  body: string;
  from: string;
  cta: string;
  /** Badge on the featured tier. */
  popular: string;
  /** Note shown while prices are in dollars; {rate} becomes TOMAN_PER_USD. */
  note: string;
  /** Note shown while prices are in Toman. */
  noteIrt: string;
  /** Pages outside Iran: no Toman switch and no exchange rate. */
  noteUsd?: string;
  /** Labels of the currency switch. */
  currency: { label: string; usd: string; irt: string };
  items: StarterPackage[];
  /** Specialised work: no fixed "from" price, quoted after review. */
  custom: { name: string; price: string; time: string; summary: string; includes: string[]; cta: string };
};

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
export const formatUsd = usd;

const numLocale = (lang: Locale) => (lang === "fa" ? "fa-IR" : lang === "ar" ? "ar-EG" : lang === "fr" ? "fr-FR" : "en-US");
/** A note with the current rate filled in. */
export const withRate = (text: string, lang: Locale) => text.replace("{rate}", TOMAN_PER_USD.toLocaleString(numLocale(lang)));

/** Toman price of a tier, e.g. "۴۰ میلیون تومان" or "40 million Toman". */
export function formatToman(id: PackageId, lang: Locale): string {
  const n = (tierPrices[id] / 1_000_000).toLocaleString(numLocale(lang), { maximumFractionDigits: 1 });
  return { fa: `${n} میلیون تومان`, en: `${n} million Toman`, fr: `${n} millions de tomans`, ar: `${n} مليون تومان` }[lang];
}

/** The starting price as a visitor in this language counts: Toman in Persian, dollars elsewhere. */
export const startingPrice = (id: PackageId, lang: Locale) => (lang === "fa" ? formatToman(id, lang) : formatUsd(usdOf(id)));

export const packages: Record<PackageLocale, PackagesCopy> = {
  fa: {
    label: "— خدمات و قیمت‌ها",
    titleA: "قیمت شفاف،",
    titleB: "بدون غافلگیری.",
    body: "سه بسته که هر کدام همه‌ی امکانات بسته‌ی قبلی را دارد، به‌علاوه‌ی قیمت اختصاصی برای پروژه‌های تخصصی. هر پروژه قبل از شروع کار قیمت قطعی می‌گیرد.",
    from: "از",
    cta: "شروع با این بسته",
    popular: "پیشنهادی",
    note: "قیمت‌ها پایه‌اند و قیمت قطعی پیش از شروع، کتبی اعلام می‌شود. پرداخت کارت‌به‌کارت است. مطمئن نیستی کدام مناسب است؟ پروژه‌ات را پایین بنویس تا ظرف ۲۴ ساعت قیمت قطعی بدهم.",
    noteIrt: "قیمت‌ها پایه‌اند و قیمت قطعی پیش از شروع، کتبی اعلام می‌شود. پرداخت کارت‌به‌کارت است. مطمئن نیستی کدام مناسب است؟ پروژه‌ات را پایین بنویس تا ظرف ۲۴ ساعت قیمت قطعی بدهم.",
    currency: { label: "نمایش قیمت به", usd: "دلار", irt: "تومان" },
    items: [
      { id: "landing", name: "صفحه‌ی معرفی", time: "حدود ۷ روز", summary: "یک صفحه‌ی سریع و شیک که کارت را معرفی می‌کند و بازدیدکننده را به تماس می‌رساند.", includes: ["سایت یک‌صفحه‌ای، سریع و مناسب موبایل", "معرفی خدمات، گالری کوچک و نقشه", "فرم تماس و دکمه‌ی واتس‌اپ و تلگرام", "سئوی پایه و ثبت در گوگل"] },
      { id: "business", name: "سایت کامل کسب‌وکار", time: "حدود ۲ تا ۳ هفته", summary: "سایت چندصفحه‌ای که محتوایش را خودت از پنل مدیریت به‌روز می‌کنی.", base: "همه‌ی امکانات صفحه‌ی معرفی، به‌علاوه:", includes: ["تا ۸ صفحه: خدمات، درباره، نمونه‌کار، وبلاگ و تماس", "پنل مدیریت برای ویرایش متن، عکس و مقاله", "دو زبان، مثلاً فارسی و انگلیسی", "سئوی کامل، گوگل آنالیتیکس و سرچ کنسول"], featured: true },
      { id: "platform", name: "سایت + سیستم آنلاین", time: "حدود ۴ تا ۶ هفته", summary: "فروشگاه، رزرو یا نوبت‌دهی آنلاین با پرداخت، حساب مشتری و پنل مدیریت.", base: "همه‌ی امکانات سایت کامل، به‌علاوه:", includes: ["فروشگاه، رزرو یا نوبت‌دهی آنلاین", "درگاه پرداخت و حساب کاربری مشتری", "پنل مدیریت سفارش‌ها و گزارش فروش", "چت‌بات هوش مصنوعی روی محتوای سایت", "یک ماه پشتیبانی رایگان"] },
    ],
    custom: { name: "پروژه‌های تخصصی", price: "قیمت بعد از بررسی", time: "اول نیازهایت را رایگان بررسی می‌کنم", summary: "کارهای بزرگ یا خیلی فنی بعد از بررسی دامنه‌ی کار قیمت دقیق می‌گیرند.", includes: ["دستیار هوش مصنوعی اختصاصی روی اسناد و داده‌های شرکت", "مدل‌های زبانی روی سرور و GPU خودت", "مارکت‌پلیس، پلتفرم چندفروشنده و سامانه‌های بزرگ", "اتصال‌های پیچیده، مهاجرت داده و بک‌اند پرترافیک"], cta: "درخواست قیمت" },
  },
  en: {
    label: "— Services & pricing",
    titleA: "Clear prices,",
    titleB: "no surprises.",
    body: "Three packages, each including everything in the one before, plus custom quotes for specialised work. Every project gets a fixed quote before any work begins.",
    from: "from",
    cta: "Start with this package",
    popular: "Recommended",
    note: "Prices in US dollars, converted at 1 USD = {rate} Toman. Not sure which one fits? Describe your project below and I’ll reply with a fixed quote within 24 hours.",
    noteUsd: "Prices in US dollars. Fixed scope, price and timeline in writing before work starts. Payment in USDT (crypto) or another method we agree on. Not sure which one fits? Describe your project below and I’ll reply with a fixed quote within 24 hours.",
    noteIrt: "Prices in Toman. Not sure which one fits? Describe your project below and I’ll reply with a fixed quote within 24 hours.",
    currency: { label: "Show prices in", usd: "USD", irt: "Toman" },
    items: [
      { id: "landing", name: "Landing Page", time: "About 7 days", summary: "One fast, polished page that explains what you do and turns visitors into enquiries.", includes: ["One-page website, fast and mobile-first", "Services, a small gallery and a map", "Contact form plus WhatsApp and Telegram buttons", "Basic SEO and Google indexing"] },
      { id: "business", name: "Full Business Website", time: "About 2–3 weeks", summary: "A multi-page site whose content you update yourself from an admin panel.", base: "Everything in Landing Page, plus:", includes: ["Up to 8 pages: services, about, portfolio, blog, contact", "Admin panel to edit text, images and articles", "Two languages, e.g. English and French", "Full SEO, Google Analytics and Search Console"], featured: true },
      { id: "platform", name: "Website + Online System", time: "About 4–6 weeks", summary: "An online shop, booking or appointment system with payments, customer accounts and an admin panel.", base: "Everything in Full Business Website, plus:", includes: ["Online shop, booking or appointments", "Payment gateway and customer accounts", "Admin panel for orders and sales reports", "AI chatbot trained on your site’s content", "One month of free support"] },
    ],
    custom: { name: "Specialised projects", price: "Quote after review", time: "Free review of your requirements first", summary: "Large or highly technical work gets an exact price once I’ve reviewed the scope.", includes: ["Custom AI assistant on your company’s documents and data", "Self-hosted LLMs on your own servers and GPUs", "Marketplaces, multi-vendor platforms and large systems", "Complex integrations, migrations and high-load backends"], cta: "Request a quote" },
  },
  fr: {
    label: "— Services et tarifs",
    titleA: "Des prix clairs,",
    titleB: "sans surprise.",
    body: "Trois formules, chacune incluant tout ce que contient la précédente, et des devis sur mesure pour les projets spécialisés. Chaque projet reçoit un devis fixe avant le début du travail.",
    from: "à partir de",
    cta: "Commencer avec cette formule",
    popular: "Recommandée",
    note: "Prix en dollars américains, au taux de 1 USD = {rate} tomans. Vous hésitez ? Décrivez votre projet ci-dessous et je vous réponds avec un devis fixe sous 24 heures.",
    noteUsd: "Prix en dollars américains. Vous hésitez ? Décrivez votre projet ci-dessous et je vous réponds avec un devis fixe sous 24 heures.",
    noteIrt: "Prix en tomans. Vous hésitez ? Décrivez votre projet ci-dessous et je vous réponds avec un devis fixe sous 24 heures.",
    currency: { label: "Afficher les prix en", usd: "USD", irt: "Tomans" },
    items: [
      { id: "landing", name: "Page de présentation", time: "Environ 7 jours", summary: "Une page rapide et soignée qui présente votre activité et transforme les visiteurs en demandes.", includes: ["Site d’une page, rapide et pensé mobile", "Services, petite galerie et carte", "Formulaire de contact et boutons WhatsApp et Telegram", "SEO de base et indexation Google"] },
      { id: "business", name: "Site d’entreprise complet", time: "Environ 2 à 3 semaines", summary: "Un site de plusieurs pages dont vous modifiez vous-même le contenu depuis un panneau d’administration.", base: "Tout ce que contient la page de présentation, plus :", includes: ["Jusqu’à 8 pages : services, à propos, réalisations, blog, contact", "Panneau d’administration pour textes, images et articles", "Deux langues, par exemple français et anglais", "SEO complet, Google Analytics et Search Console"], featured: true },
      { id: "platform", name: "Site + système en ligne", time: "Environ 4 à 6 semaines", summary: "Boutique en ligne, réservation ou prise de rendez-vous avec paiement, comptes clients et administration.", base: "Tout ce que contient le site complet, plus :", includes: ["Boutique, réservation ou rendez-vous en ligne", "Paiement en ligne et comptes clients", "Gestion des commandes et rapports de ventes", "Chatbot IA entraîné sur le contenu du site", "Un mois d’assistance gratuite"] },
    ],
    custom: { name: "Projets spécialisés", price: "Devis après étude", time: "Étude gratuite de vos besoins d’abord", summary: "Les projets importants ou très techniques reçoivent un prix exact après étude du périmètre.", includes: ["Assistant IA sur mesure pour les documents et données de l’entreprise", "LLM auto-hébergés sur vos serveurs et GPU", "Marketplaces, plateformes multi-vendeurs et grands systèmes", "Intégrations complexes, migrations et back-ends à forte charge"], cta: "Demander un devis" },
  },
  ar: {
    label: "— الخدمات والأسعار",
    titleA: "أسعار واضحة،",
    titleB: "بلا مفاجآت.",
    body: "ثلاث باقات، كل واحدة تشمل كل ما في الباقة السابقة، وعروض أسعار مخصصة للمشاريع المتخصصة. يحصل كل مشروع على عرض سعر ثابت قبل بدء العمل.",
    from: "ابتداءً من",
    cta: "ابدأ بهذه الباقة",
    popular: "مُوصى بها",
    note: "الأسعار بالدولار الأمريكي، بسعر صرف 1 دولار = {rate} تومان. لست متأكدًا أيها يناسبك؟ صف مشروعك في الأسفل وسأرد بعرض سعر ثابت خلال 24 ساعة.",
    noteUsd: "الأسعار بالدولار الأمريكي. لست متأكدًا أيها يناسبك؟ صف مشروعك في الأسفل وسأرد بعرض سعر ثابت خلال 24 ساعة.",
    noteIrt: "الأسعار بالتومان. لست متأكدًا أيها يناسبك؟ صف مشروعك في الأسفل وسأرد بعرض سعر ثابت خلال 24 ساعة.",
    currency: { label: "عرض الأسعار بـ", usd: "دولار", irt: "تومان" },
    items: [
      { id: "landing", name: "صفحة تعريفية", time: "نحو 7 أيام", summary: "صفحة واحدة سريعة وأنيقة تعرّف بعملك وتحوّل الزوار إلى طلبات.", includes: ["موقع من صفحة واحدة، سريع ومصمم للجوال", "الخدمات ومعرض صغير وخريطة", "نموذج تواصل وأزرار واتساب وتيليجرام", "تحسين أساسي لمحركات البحث وفهرسة في جوجل"] },
      { id: "business", name: "موقع أعمال متكامل", time: "نحو 2 إلى 3 أسابيع", summary: "موقع متعدد الصفحات تحدّث محتواه بنفسك من لوحة الإدارة.", base: "كل ما في الصفحة التعريفية، إضافة إلى:", includes: ["حتى 8 صفحات: الخدمات، من نحن، الأعمال، المدونة، التواصل", "لوحة إدارة لتعديل النصوص والصور والمقالات", "لغتان، مثل العربية والإنجليزية", "تحسين كامل لمحركات البحث مع Google Analytics وSearch Console"], featured: true },
      { id: "platform", name: "موقع + نظام إلكتروني", time: "نحو 4 إلى 6 أسابيع", summary: "متجر إلكتروني أو نظام حجز ومواعيد مع دفع إلكتروني وحسابات للعملاء ولوحة إدارة.", base: "كل ما في موقع الأعمال المتكامل، إضافة إلى:", includes: ["متجر أو حجز أو مواعيد عبر الإنترنت", "بوابة دفع وحسابات للعملاء", "إدارة الطلبات وتقارير المبيعات", "روبوت محادثة بالذكاء الاصطناعي من محتوى موقعك", "شهر دعم مجاني"] },
    ],
    custom: { name: "مشاريع متخصصة", price: "السعر بعد المراجعة", time: "مراجعة مجانية لمتطلباتك أولًا", summary: "الأعمال الكبيرة أو التقنية جدًا تحصل على سعر دقيق بعد مراجعة النطاق.", includes: ["مساعد ذكاء اصطناعي مخصص لمستندات شركتك وبياناتها", "نماذج لغوية مستضافة على خوادمك ووحدات GPU لديك", "أسواق إلكترونية ومنصات متعددة البائعين وأنظمة كبيرة", "تكاملات معقدة وترحيل بيانات وأنظمة خلفية عالية الحمل"], cta: "اطلب عرض سعر" },
  },
};

export const packagesFor = (lang: Locale): PackagesCopy | null => packages[lang];
