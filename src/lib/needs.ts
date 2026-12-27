import type { Locale } from "@/i18n";
import type { PackageId } from "./packages";

/**
 * What a customer can switch on in the «چه کاری برایت انجام می‌دهم» section, in words that need no technical background.
 * `tier` is the smallest package that includes it (see packages.ts); without a tier the work is quoted after a review.
 */
export type NeedId = "panel" | "google" | "lang" | "shop" | "ai" | "bot";
export const needs: { id: NeedId; tier?: PackageId }[] = [
  { id: "shop", tier: "platform" },
  { id: "ai", tier: "platform" },
  { id: "google", tier: "business" },
  { id: "panel", tier: "business" },
  { id: "lang", tier: "business" },
  { id: "bot" },
];

type Copy = {
  items: Record<NeedId, { title: string; detail: string }>;
  group: string; base: string; idle: string; from: string; extra: string; cta: string; brief: string; goal: string;
  scene: { brand: string; hello: string; helloOther: string; button: string; buttonOther: string; langs: [string, string]; buy: string; paid: string; ask: string; answer: string; search: string; result: string; panel: string; edit: string; bot: string; report: string };
};

export const needsCopy: Record<Locale, Copy> = {
  fa: {
    items: {
      shop: { title: "فروش و پرداخت آنلاین", detail: "مشتری خودش سفارش می‌دهد و آنلاین پرداخت می‌کند." },
      ai: { title: "دستیار هوش مصنوعی", detail: "از روی اطلاعات خودت جواب مشتری را می‌دهد." },
      google: { title: "دیده شدن در گوگل", detail: "سایت طوری ساخته می‌شود که گوگل خوب بفهمدش." },
      panel: { title: "پنل مدیریت", detail: "متن، عکس و مقاله را خودت عوض می‌کنی." },
      lang: { title: "سایت دو زبانه", detail: "برای مشتری خارجی، مثلاً فارسی و انگلیسی." },
      bot: { title: "ربات و گزارش خودکار", detail: "سفارش و گزارش روزانه می‌آید توی تلگرامت." },
    },
    group: "چه چیزهایی لازم داری؟", base: "سایت سریع و مناسب موبایل، همیشه هست", idle: "هر کدام را لازم داری روشن کن تا قیمت حدودی‌اش را ببینی.", from: "از", extra: "ربات بعد از بررسی قیمت می‌گیرد.", cta: "با همین‌ها سفارش بده", brief: "چیزهایی که لازم دارم", goal: "ساخت سایت",
    scene: { brand: "کسب‌وکار تو", hello: "خوش آمدید", helloOther: "Welcome", button: "تماس با ما", buttonOther: "Contact us", langs: ["فا", "EN"], buy: "خرید", paid: "پرداخت شد", ask: "امروز باز هستید؟", answer: "بله، تا ساعت ۹ شب.", search: "کسب‌وکار تو", result: "سایت رسمی، تماس و آدرس", panel: "پنل مدیریت", edit: "ذخیره شد", bot: "ربات تلگرام", report: "یک سفارش تازه داری" },
  },
  en: {
    items: {
      shop: { title: "Online sales and payment", detail: "Customers order and pay online by themselves." },
      ai: { title: "AI assistant", detail: "Answers customers from your own information." },
      google: { title: "Being found on Google", detail: "Built so that Google understands it well." },
      panel: { title: "Admin panel", detail: "You change text, photos and articles yourself." },
      lang: { title: "Two languages", detail: "For customers abroad, e.g. English and French." },
      bot: { title: "Bot and automatic reports", detail: "Orders and daily reports arrive in your Telegram." },
    },
    group: "What do you need?", base: "A fast, mobile-friendly site is always included", idle: "Switch on what you need to see a starting price.", from: "from", extra: "The bot is quoted after a review.", cta: "Order with these", brief: "What I need", goal: "Build a website",
    scene: { brand: "Your business", hello: "Welcome", helloOther: "Bienvenue", button: "Contact us", buttonOther: "Contact", langs: ["EN", "FR"], buy: "Buy", paid: "Paid", ask: "Are you open today?", answer: "Yes, until 9 pm.", search: "your business", result: "Official site, contact and address", panel: "Admin panel", edit: "Saved", bot: "Telegram bot", report: "You have a new order" },
  },
  fr: {
    items: {
      shop: { title: "Vente et paiement en ligne", detail: "Le client commande et paie en ligne tout seul." },
      ai: { title: "Assistant IA", detail: "Répond aux clients avec vos propres informations." },
      google: { title: "Être trouvé sur Google", detail: "Un site conçu pour être bien compris par Google." },
      panel: { title: "Administration du site", detail: "Vous modifiez vous-même textes, photos et articles." },
      lang: { title: "Deux langues", detail: "Pour vos clients étrangers, par ex. français et anglais." },
      bot: { title: "Bot et rapports automatiques", detail: "Commandes et rapports arrivent dans votre Telegram." },
    },
    group: "De quoi avez-vous besoin ?", base: "Un site rapide et adapté au mobile est toujours inclus", idle: "Activez ce qu’il vous faut pour voir un prix de départ.", from: "à partir de", extra: "Le bot fait l’objet d’un devis après étude.", cta: "Commander avec ces choix", brief: "Ce qu’il me faut", goal: "Créer un site",
    scene: { brand: "Votre entreprise", hello: "Bienvenue", helloOther: "Welcome", button: "Nous contacter", buttonOther: "Contact us", langs: ["FR", "EN"], buy: "Acheter", paid: "Payé", ask: "Êtes-vous ouverts aujourd’hui ?", answer: "Oui, jusqu’à 21 h.", search: "votre entreprise", result: "Site officiel, contact et adresse", panel: "Administration", edit: "Enregistré", bot: "Bot Telegram", report: "Nouvelle commande reçue" },
  },
  ar: {
    items: {
      shop: { title: "البيع والدفع الإلكتروني", detail: "يطلب العميل ويدفع عبر الإنترنت بنفسه." },
      ai: { title: "مساعد ذكاء اصطناعي", detail: "يجيب عملاءك اعتمادًا على معلوماتك." },
      google: { title: "الظهور في Google", detail: "موقع مبني ليفهمه Google جيدًا." },
      panel: { title: "لوحة الإدارة", detail: "تعدّل النصوص والصور والمقالات بنفسك." },
      lang: { title: "موقع بلغتين", detail: "لعملائك في الخارج، مثل العربية والإنجليزية." },
      bot: { title: "بوت وتقارير تلقائية", detail: "تصلك الطلبات والتقارير اليومية على Telegram." },
    },
    group: "ماذا تحتاج؟", base: "موقع سريع ومناسب للجوال، موجود دائمًا", idle: "فعّل ما تحتاجه لترى السعر المبدئي.", from: "ابتداءً من", extra: "يُسعَّر البوت بعد المراجعة.", cta: "اطلب بهذه الخيارات", brief: "ما أحتاجه", goal: "إنشاء موقع",
    scene: { brand: "عملك", hello: "أهلًا بكم", helloOther: "Welcome", button: "تواصل معنا", buttonOther: "Contact us", langs: ["ع", "EN"], buy: "شراء", paid: "تم الدفع", ask: "هل أنتم مفتوحون اليوم؟", answer: "نعم، حتى التاسعة مساءً.", search: "عملك", result: "الموقع الرسمي والتواصل والعنوان", panel: "لوحة الإدارة", edit: "تم الحفظ", bot: "بوت Telegram", report: "لديك طلب جديد" },
  },
};
