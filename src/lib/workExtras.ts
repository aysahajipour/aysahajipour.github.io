import type { Locale } from "@/i18n/config";

/**
 * Extra case-study copy per locale. "Key decisions" only restate facts already published
 * in projects.ts / the dictionaries (built, seo, problem); nothing here is new information.
 */
export const workUi: Record<Locale, { kicker: string; live: string; problem: string; built: string; decisions: string; stack: string; seo: string; outcomes: string; timeline: string; decisionsTitle: string; midA: string; midB: string; midCta: string }> = {
  fa: { kicker: "مطالعه‌ی موردی", live: "در حال اجرا", problem: "مسئله", built: "آنچه ساختم", decisions: "تصمیم‌های کلیدی", stack: "فناوری‌ها", seo: "جست‌وجو و رشد", outcomes: "نتیجه‌ها", timeline: "بازه‌ی زمانی", decisionsTitle: "— تصمیم‌های کلیدی", midA: "پروژه‌ات به چیزی شبیه این نیاز دارد؟", midB: "فرم کوتاه را پر کن؛ ظرف ۲۴ ساعت جواب می‌دهم.", midCta: "شروع پروژه" },
  en: { kicker: "CASE STUDY", live: "IN PRODUCTION", problem: "THE PROBLEM", built: "WHAT I BUILT", decisions: "KEY DECISIONS", stack: "STACK", seo: "SEARCH & GROWTH", outcomes: "OUTCOMES", timeline: "Timeline", decisionsTitle: "— Key decisions", midA: "Does your project need something like this?", midB: "Fill in the short brief and I’ll reply within 24 hours.", midCta: "Start a project" },
  fr: { kicker: "ÉTUDE DE CAS", live: "EN PRODUCTION", problem: "LE PROBLÈME", built: "CE QUE J’AI CONSTRUIT", decisions: "CHOIX CLÉS", stack: "TECHNOLOGIES", seo: "RECHERCHE ET CROISSANCE", outcomes: "RÉSULTATS", timeline: "Période", decisionsTitle: "— Choix clés", midA: "Votre projet a besoin de quelque chose de ce genre ?", midB: "Remplissez le court formulaire : réponse sous 24 heures.", midCta: "Lancer un projet" },
  ar: { kicker: "دراسة حالة", live: "قيد التشغيل", problem: "المشكلة", built: "ما الذي بنيته", decisions: "قرارات أساسية", stack: "التقنيات", seo: "البحث والنمو", outcomes: "النتائج", timeline: "الفترة الزمنية", decisionsTitle: "— قرارات أساسية", midA: "هل يحتاج مشروعك إلى شيء مشابه؟", midB: "املأ النموذج القصير وسأرد خلال 24 ساعة.", midCta: "ابدأ مشروعًا" },
};

export const workDecisions: Record<string, Record<Locale, string[]>> = {
  asllmarket: {
    fa: [
      "رندر سمت سرور، تا موتور جست‌وجو متن کامل، محصولات و لینک‌ها را بدون اجرای جاوااسکریپت ببیند.",
      "پرداخت امانی: مبلغ تا تأیید دریافت کالا نگه داشته می‌شود؛ اعتماد بخشی از خود فرایند است.",
      "ترجمه‌ی خودکار با هوش مصنوعی همراه با اعتبارسنجی خروجی و پیگیری خطا، نه خروجی خام ماشین.",
    ],
    en: [
      "Server-side rendering, so search engines see the full text, products and links without running JavaScript.",
      "Escrow payment: the money is held until the buyer confirms delivery, so trust is built into the flow itself.",
      "AI translation with output validation and error tracking, rather than raw machine output.",
    ],
    fr: [
      "Rendu côté serveur, pour que les moteurs de recherche voient tout le texte, les produits et les liens sans exécuter de JavaScript.",
      "Paiement séquestre : l’argent est conservé jusqu’à la confirmation de réception, la confiance fait partie du parcours.",
      "Traduction par IA avec validation des résultats et suivi des erreurs, plutôt qu’une sortie machine brute.",
    ],
    ar: [
      "العرض من جهة الخادم، لترى محركات البحث النص الكامل والمنتجات والروابط دون تشغيل JavaScript.",
      "الدفع بالضمان: يُحتجز المبلغ حتى يؤكد المشتري استلام البضاعة، فتصبح الثقة جزءًا من العملية نفسها.",
      "ترجمة بالذكاء الاصطناعي مع التحقق من المخرجات وتتبّع الأخطاء، بدل مخرجات آلية خام.",
    ],
  },
  vitmeet: {
    fa: [
      "مدل‌ها روی سرورهای GPU خود مجموعه با vLLM اجرا می‌شوند؛ داده بیرون نمی‌رود.",
      "درگاه سازگار با OpenAI جلوی مدل‌ها، تا اپلیکیشن فقط با یک API استاندارد حرف بزند.",
      "پنل پایش اختصاصی، برای پیدا کردن خطا پیش از کاربر.",
    ],
    en: [
      "Models run on the organisation’s own GPU servers with vLLM, so data never leaves.",
      "An OpenAI-compatible gateway in front of the models, so the app talks to one standard API.",
      "A dedicated monitoring panel, to catch errors before users do.",
    ],
    fr: [
      "Les modèles tournent sur les propres serveurs GPU de l’organisation avec vLLM : les données ne sortent jamais.",
      "Une passerelle compatible OpenAI devant les modèles, pour que l’application ne parle qu’à une API standard.",
      "Un panneau de supervision dédié, pour repérer les erreurs avant les utilisateurs.",
    ],
    ar: [
      "تعمل النماذج على خوادم GPU الخاصة بالمؤسسة عبر vLLM، فلا تخرج البيانات أبدًا.",
      "بوابة متوافقة مع OpenAI أمام النماذج، ليتعامل التطبيق مع واجهة API قياسية واحدة.",
      "لوحة مراقبة مخصّصة، لاكتشاف الأخطاء قبل أن يلاحظها المستخدم.",
    ],
  },
};
