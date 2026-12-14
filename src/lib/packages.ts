/**
 * Starter packages with USD "from" prices, shown on the English, French and
 * Arabic home pages (international clients). The Persian page keeps quoting
 * in Toman through the order form, so it has no entry here.
 * Prices are starting points: the final quote is fixed before work starts.
 */
import type { Locale } from "@/i18n";

export type PackageLocale = Exclude<Locale, "fa">;

export type StarterPackage = {
  id: "landing" | "ai-assistant" | "web-app";
  /** Starting price in USD, used for the text and for the JSON-LD offer. */
  fromUsd: number;
  name: string;
  /** Delivery time, or how the quote is made. */
  time: string;
  summary: string;
  includes: string[];
};

type PackagesCopy = {
  label: string;
  titleA: string;
  titleB: string;
  body: string;
  from: string;
  cta: string;
  note: string;
  items: StarterPackage[];
  /** Specialised work: no fixed "from" price, quoted after review. */
  custom: { name: string; price: string; time: string; summary: string; includes: string[]; cta: string };
};

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
export const formatUsd = usd;

export const packages: Record<PackageLocale, PackagesCopy> = {
  en: {
    label: "— Starter packages",
    titleA: "Clear prices,",
    titleB: "no surprises.",
    body: "Three common starting points, plus custom quotes for specialised work. Every project gets a fixed quote before any work begins, so you know the price up front.",
    from: "from",
    cta: "Start with this package",
    note: "Prices in US dollars. Not sure which one fits? Describe your project below and I’ll reply with a fixed quote within 24 hours.",
    items: [
      { id: "landing", fromUsd: 200, name: "Landing Page Sprint", time: "About 7 days", summary: "A fast one-page site that explains what you do and turns visitors into enquiries.", includes: ["One-page website, mobile-first and fast", "Contact or order form", "Optional extra languages (EN, FR, AR, FA)", "Basic technical SEO and Search Console setup"] },
      { id: "ai-assistant", fromUsd: 400, name: "AI Assistant for Your Business", time: "About 10 days", summary: "A chatbot that answers your customers from your own content, on your site, Telegram or WhatsApp.", includes: ["Answers from your documents, FAQ or website (RAG)", "Website widget, Telegram or WhatsApp", "Says “I don’t know” instead of making things up", "Hosted model or self-hosted, your choice"] },
      { id: "web-app", fromUsd: 600, name: "Custom Web App / Shop", time: "Scoped after a free 20-minute call", summary: "An online shop, booking system or internal tool, built and deployed end to end.", includes: ["Accounts, admin panel and database", "Payments and integrations", "Deployment with Docker on your server", "Monitoring and a handover guide"] },
    ],
    custom: { name: "Specialised projects", price: "Quote after review", time: "Free review of your requirements first", summary: "Complex or highly technical work gets an exact price once I’ve reviewed the scope.", includes: ["Self-hosted LLMs and AI infrastructure on your GPUs", "Marketplaces, multi-vendor platforms and large systems", "Complex integrations, migrations and high-load backends", "Fixed price and timeline before work starts"], cta: "Request a quote" },
  },
  fr: {
    label: "— Formules de départ",
    titleA: "Des prix clairs,",
    titleB: "sans surprise.",
    body: "Trois points de départ fréquents, et des devis sur mesure pour les projets spécialisés. Chaque projet reçoit un devis fixe avant le début du travail : vous connaissez le prix dès le départ.",
    from: "à partir de",
    cta: "Commencer avec cette formule",
    note: "Prix en dollars américains. Vous hésitez ? Décrivez votre projet ci-dessous et je vous réponds avec un devis fixe sous 24 heures.",
    items: [
      { id: "landing", fromUsd: 200, name: "Landing page express", time: "Environ 7 jours", summary: "Un site d’une page, rapide, qui explique votre activité et transforme les visiteurs en demandes.", includes: ["Site d’une page, pensé mobile et rapide", "Formulaire de contact ou de commande", "Langues supplémentaires en option (EN, FR, AR, FA)", "SEO technique de base et configuration de Search Console"] },
      { id: "ai-assistant", fromUsd: 400, name: "Assistant IA pour votre entreprise", time: "Environ 10 jours", summary: "Un chatbot qui répond à vos clients à partir de vos propres contenus, sur votre site, Telegram ou WhatsApp.", includes: ["Réponses tirées de vos documents, FAQ ou site (RAG)", "Widget sur le site, Telegram ou WhatsApp", "Dit « je ne sais pas » plutôt que d’inventer", "Modèle hébergé ou auto-hébergé, au choix"] },
      { id: "web-app", fromUsd: 600, name: "Application web / boutique sur mesure", time: "Cadrée après un appel gratuit de 20 minutes", summary: "Une boutique en ligne, un système de réservation ou un outil interne, conçu et déployé de bout en bout.", includes: ["Comptes, panneau d’administration et base de données", "Paiements et intégrations", "Déploiement avec Docker sur votre serveur", "Supervision et guide de passation"] },
    ],
    custom: { name: "Projets spécialisés", price: "Devis après étude", time: "Étude gratuite de vos besoins d’abord", summary: "Les projets complexes ou très techniques reçoivent un prix exact après étude du périmètre.", includes: ["LLM auto-hébergés et infrastructure IA sur vos GPU", "Marketplaces, plateformes multi-vendeurs et grands systèmes", "Intégrations complexes, migrations et back-ends à forte charge", "Prix et délai fixes avant le début du travail"], cta: "Demander un devis" },
  },
  ar: {
    label: "— باقات البداية",
    titleA: "أسعار واضحة،",
    titleB: "بلا مفاجآت.",
    body: "ثلاث نقاط بداية شائعة، وعروض أسعار مخصصة للمشاريع المتخصصة. يحصل كل مشروع على عرض سعر ثابت قبل بدء العمل، فتعرف السعر من البداية.",
    from: "ابتداءً من",
    cta: "ابدأ بهذه الباقة",
    note: "الأسعار بالدولار الأمريكي. لست متأكدًا أيها يناسبك؟ صف مشروعك في الأسفل وسأرد بعرض سعر ثابت خلال 24 ساعة.",
    items: [
      { id: "landing", fromUsd: 200, name: "صفحة هبوط سريعة", time: "نحو 7 أيام", summary: "موقع من صفحة واحدة، سريع، يشرح ما تقدمه ويحوّل الزوار إلى طلبات.", includes: ["موقع من صفحة واحدة، مصمم للجوال وسريع", "نموذج تواصل أو طلب", "لغات إضافية اختيارية (EN، FR، AR، FA)", "تحسين تقني أساسي لمحركات البحث وإعداد Search Console"] },
      { id: "ai-assistant", fromUsd: 400, name: "مساعد ذكاء اصطناعي لعملك", time: "نحو 10 أيام", summary: "روبوت محادثة يجيب عملاءك من محتواك أنت، على موقعك أو تيليجرام أو واتساب.", includes: ["إجابات من مستنداتك أو الأسئلة الشائعة أو موقعك (RAG)", "نافذة على الموقع أو تيليجرام أو واتساب", "يقول «لا أعرف» بدل اختلاق الإجابات", "نموذج مستضاف أو على خادمك، حسب اختيارك"] },
      { id: "web-app", fromUsd: 600, name: "تطبيق ويب أو متجر مخصص", time: "يُحدَّد بعد مكالمة مجانية مدتها 20 دقيقة", summary: "متجر إلكتروني أو نظام حجز أو أداة داخلية، يُبنى ويُنشر من البداية إلى النهاية.", includes: ["حسابات ولوحة إدارة وقاعدة بيانات", "مدفوعات وتكاملات", "نشر باستخدام Docker على خادمك", "مراقبة ودليل تسليم"] },
    ],
    custom: { name: "مشاريع متخصصة", price: "السعر بعد المراجعة", time: "مراجعة مجانية لمتطلباتك أولًا", summary: "الأعمال المعقدة أو التقنية جدًا تحصل على سعر دقيق بعد مراجعة النطاق.", includes: ["نماذج لغوية مستضافة ذاتيًا وبنية ذكاء اصطناعي على خوادمك", "أسواق إلكترونية ومنصات متعددة البائعين وأنظمة كبيرة", "تكاملات معقدة وترحيل بيانات وأنظمة خلفية عالية الحمل", "سعر ومدة ثابتان قبل بدء العمل"], cta: "اطلب عرض سعر" },
  },
};

export const packagesFor = (lang: Locale): PackagesCopy | null => (lang === "fa" ? null : packages[lang]);
