import type { Locale } from "@/i18n/config";

/**
 * Short eyebrows ("02 / THE PROCESS") shown above each home section, per locale.
 * Numbers follow the real page order, so they are computed from the list of sections that render.
 */
const names = {
  projects: { fa: "کارهای منتشرشده", en: "SHIPPED WORK", fr: "PROJETS LIVRÉS", ar: "أعمال منشورة" },
  concepts: { fa: "سایت‌های نمونه", en: "INTERACTIVE CONCEPTS", fr: "CONCEPTS INTERACTIFS", ar: "نماذج تفاعلية" },
  services: { fa: "چه چیزی می‌سازم", en: "WHAT I CAN BUILD", fr: "CE QUE JE CONSTRUIS", ar: "ما الذي أبنيه" },
  pricing: { fa: "بسته‌های شروع", en: "STARTER PACKAGES", fr: "FORFAITS DE DÉPART", ar: "باقات البداية" },
  brief: { fa: "شروع پروژه", en: "START A PROJECT", fr: "LANCER UN PROJET", ar: "ابدأ مشروعًا" },
  faq: { fa: "سؤال‌های رایج", en: "COMMON QUESTIONS", fr: "QUESTIONS FRÉQUENTES", ar: "أسئلة شائعة" },
  intro: { fa: "هدف همه‌ی این‌ها", en: "THE POINT OF IT ALL", fr: "L’ESSENTIEL", ar: "جوهر الفكرة" },
  approach: { fa: "فرایند کار", en: "THE PROCESS", fr: "LA MÉTHODE", ar: "طريقة العمل" },
  about: { fa: "آدمِ پشت کار", en: "THE PERSON BEHIND IT", fr: "QUI EST DERRIÈRE", ar: "من وراء العمل" },
  testimonials: { fa: "نظر مشتری‌ها", en: "TESTIMONIALS", fr: "TÉMOIGNAGES", ar: "آراء العملاء" },
  resume: { fa: "رزومه", en: "RESUME", fr: "CV", ar: "السيرة الذاتية" },
  capabilities: { fa: "از من چه برمی‌آید", en: "WHAT I CAN DO", fr: "CE QUE JE SAIS FAIRE", ar: "ما أتقنه" },
  contact: { fa: "بیایید واقعی‌اش کنیم", en: "LET’S MAKE IT REAL", fr: "CONCRÉTISONS-LE", ar: "لنجعلها حقيقة" },
  pixelLab: { fa: "آزمایشگاه پیکسل", en: "PIXEL LAB", fr: "LABO PIXEL", ar: "مختبر البكسل" },
} satisfies Record<string, Record<Locale, string>>;

export type SectionKey = keyof typeof names;

const digits: Partial<Record<Locale, string>> = { fa: "۰۱۲۳۴۵۶۷۸۹", ar: "٠١٢٣٤٥٦٧٨٩" };
/** Two-digit number in the locale's own digits: 3 → "۰۳" in Persian. */
export const pad2 = (n: number, lang: Locale) => {
  const s = String(n).padStart(2, "0");
  const d = digits[lang];
  return d ? s.replace(/\d/g, c => d[+c]) : s;
};

/** Returns a lookup that gives "NN / Name" for each section in `order`. */
export function sectionKickers(order: SectionKey[], lang: Locale) {
  return (key: SectionKey) => {
    const i = order.indexOf(key);
    return i < 0 ? names[key][lang] : `${pad2(i + 1, lang)} / ${names[key][lang]}`;
  };
}
export const sectionName = (key: SectionKey, lang: Locale) => names[key][lang];

/** Decorative English strings on the home page, localized. */
export const homeUi = {
  pricingNav: { fa: "خدمات و قیمت", en: "Services & pricing", fr: "Services et tarifs", ar: "الخدمات والأسعار" },
  faqNav: { fa: "سؤال‌های رایج", en: "FAQ", fr: "Questions", ar: "أسئلة شائعة" },
  heroKicker: { fa: "توسعه‌دهنده‌ی فول‌استک / وب + هوش مصنوعی", en: "FULL-STACK DEVELOPER / WEB + AI", fr: "DÉVELOPPEUSE FULL-STACK / WEB + IA", ar: "مطوّرة ويب متكاملة / ويب + ذكاء اصطناعي" },
  scroll: { fa: "برای دیدن، پایین بیا", en: "SCROLL TO EXPLORE", fr: "DÉFILEZ POUR EXPLORER", ar: "مرّر للاستكشاف" },
  available: { fa: "آماده‌ی پروژه‌های جدید", en: "AVAILABLE FOR NEW PROJECTS", fr: "DISPONIBLE POUR DE NOUVEAUX PROJETS", ar: "متاحة لمشاريع جديدة" },
  caseStudy: { fa: "مطالعه‌ی موردی", en: "CASE STUDY", fr: "ÉTUDE DE CAS", ar: "دراسة حالة" },
  live: { fa: "آنلاین", en: "LIVE", fr: "EN LIGNE", ar: "مباشر" },
  miniTitle: { fa: "پروژه‌ای شبیه این‌ها در ذهن داری؟", en: "Have a project like these in mind?", fr: "Un projet de ce genre en tête ?", ar: "هل لديك مشروع مثل هذه في ذهنك؟" },
  miniBody: { fa: "فرم کوتاه را پر کن؛ حدود دو دقیقه طول می‌کشد.", en: "Fill in the short brief — it takes about two minutes.", fr: "Remplissez le court formulaire : moins d’une minute.", ar: "املأ النموذج القصير؛ يستغرق أقل من دقيقة." },
} satisfies Record<string, Record<Locale, string>>;

export const aboutFacts: Record<Locale, [string, string][]> = {
    fa: [["پاسخ", "زیر ۲۴ ساعت"], ["قیمت", "کتبی و قطعی، پیش از شروع"], ["تحویل", "از ۷ روز"], ["زبان‌ها", "فارسی، انگلیسی، فرانسوی"]],
    en: [["Reply", "Within 24 hours"], ["Quote", "Fixed, in writing, before work"], ["Launch", "From 7 days"], ["Languages", "English · Persian · French"]],
    fr: [["Réponse", "Sous 24 h"], ["Devis", "Fixe et écrit, avant le début"], ["Lancement", "Dès 7 jours"], ["Langues", "Français · English · persan"]],
    ar: [["الرد", "خلال 24 ساعة"], ["السعر", "ثابت ومكتوب قبل البدء"], ["الإطلاق", "من 7 أيام"], ["اللغات", "الفارسية، الإنجليزية، الفرنسية"]],
  };
