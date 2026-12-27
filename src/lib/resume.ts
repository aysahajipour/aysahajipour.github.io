/**
 * Public resume content (from the owner's freelance resume). Owner asked:
 * no education and no downloadable file on the site.
 * Strings are { fa, en, fr, ar }; the Text type makes every locale required.
 */
import type { Text } from "./skills";

const t = (fa: string, en: string, fr: string, ar: string): Text => ({ fa, en, fr, ar });

export const resume = {
  headline: t("مهندس بک‌اند و زیرساخت هوش مصنوعی · توسعه‌دهنده‌ی فول‌استک", "Backend & AI Infrastructure Engineer · Full-Stack Developer", "Ingénieure back-end et infrastructure IA · Développeuse full-stack", "مهندسة أنظمة خلفية وبنية تحتية للذكاء الاصطناعي · مطوّرة Full-Stack"),
  availability: t("دورکاری / فریلنس · UTC+3:30 · هم‌پوشانی منعطف با اروپا و شرق آمریکا", "Remote / Freelance · UTC+3:30 · flexible overlap with EU & US-East", "À distance / Freelance · UTC+3:30 · horaires flexibles compatibles avec l’Europe et la côte Est des États-Unis", "عمل عن بُعد / مستقل · UTC+3:30 · ساعات مرنة تتوافق مع أوروبا والساحل الشرقي الأمريكي"),
  summary: t(
    "نرم‌افزار را از طراحی تا انتشار و نگهداری، سرتاسری می‌سازم و اداره می‌کنم. مالک تنهای محصولات در حال اجرا بوده‌ام: سرویس‌های بک‌اند، رابط React، اتصال مدل‌های زبانی، پرداخت، استقرار با Docker روی لینوکس و پایش. تخصصم زیرساخت هوش مصنوعی است: اجرای مدل روی سرور اختصاصی با vLLM، درگاه‌های سازگار با OpenAI، RAG و سنجش مدل‌ها، روی بک‌اند ASP.NET Core و Python. مشتری را از یک ایده‌ی خام تا MVP منتشرشده و پایش‌شده می‌رسانم و برای نگهداری کنارش می‌مانم.",
    "Full-stack engineer who designs, ships and operates production software end to end. Sole owner of live products covering backend services, React frontends, LLM integrations, payment flows, Docker/Linux deployments and monitoring. Specialised in LLM infrastructure (self-hosted inference with vLLM, OpenAI-compatible gateways, RAG pipelines and model benchmarking) on ASP.NET Core and Python backends. Comfortable taking a client from a rough idea to a deployed, monitored MVP, and staying on to maintain it.",
    "Ingénieure full-stack, je conçois, livre et exploite des logiciels en production de bout en bout. Seule responsable de produits en service : services back-end, interfaces React, intégration de modèles de langage, paiements, déploiement avec Docker sous Linux et supervision. Spécialisée dans l’infrastructure IA (modèles auto-hébergés avec vLLM, passerelles compatibles OpenAI, RAG et évaluation de modèles) sur des back-ends ASP.NET Core et Python. J’accompagne un client d’une idée brute jusqu’à un MVP en ligne et supervisé, puis je reste à ses côtés pour la maintenance.",
    "مهندسة Full-Stack أصمّم البرمجيات وأطلقها وأديرها في بيئة التشغيل من البداية إلى النهاية. توليتُ وحدي مسؤولية منتجات قيد التشغيل: خدمات الأنظمة الخلفية، وواجهات React، وربط النماذج اللغوية، وأنظمة الدفع، والنشر باستخدام Docker على خوادم Linux، والمراقبة. تخصّصي البنية التحتية للذكاء الاصطناعي: تشغيل النماذج على خوادم خاصة عبر vLLM، وبوابات متوافقة مع OpenAI، وتقنية RAG، وتقييم النماذج، على أنظمة خلفية مبنية بـ ASP.NET Core وPython. أرافق العميل من فكرة أولية إلى نسخة MVP منشورة ومراقَبة، وأبقى إلى جانبه للصيانة.",
  ),
  experience: [
    {
      role: t("توسعه‌دهنده‌ی فول‌استک و مسئول محیط عملیاتی", "Full-Stack Developer & Production Owner", "Développeuse full-stack et responsable de la production", "مطوّرة Full-Stack ومسؤولة عن بيئة التشغيل"),
      org: "DataPd",
      period: t("ژوئیه‌ی ۲۰۲۴ تا امروز", "Jul 2024 – Present", "Juillet 2024 – aujourd’hui", "يوليو ٢٠٢٤ حتى الآن"),
      place: t("تهران (امکان دورکاری)", "Tehran (remote-capable)", "Téhéran (télétravail possible)", "طهران (مع إمكانية العمل عن بُعد)"),
      points: [
        t("طراحی و ساخت سرتاسری VitMeet: اپلیکیشن اصلی، پنل مدیریت کامل و پنل پایش اختصاصی؛ و ادامه‌ی توسعه و اداره‌اش در محیط واقعی.", "Designed and built VitMeet end to end: core app, full admin panel and a dedicated monitoring panel; continue to own its development and production operations.", "Conception et réalisation complète de VitMeet : application principale, panneau d’administration complet et panneau de supervision dédié ; j’en assure toujours le développement et l’exploitation en production.", "تصميم VitMeet وبناؤه بالكامل: التطبيق الأساسي ولوحة إدارة متكاملة ولوحة مراقبة مخصّصة، مع مواصلة تطويره وإدارته في بيئة التشغيل الفعلية."),
        t("توسعه و اداره AsllMarket: امکانات محصول، سرویس‌های هوش مصنوعی، جست‌وجو و یافتن مشتری، و اتصال درگاه پرداخت.", "Develop and operate AsllMarket: product features, AI services, search and customer-discovery workflows, and payment-gateway integration.", "Développement et exploitation d’AsllMarket : fonctionnalités du produit, services d’IA, recherche et prospection de clients, et intégration de la passerelle de paiement.", "تطوير منصة AsllMarket وإدارتها: ميزات المنتج وخدمات الذكاء الاصطناعي والبحث والوصول إلى العملاء، وربط بوابة الدفع."),
        t("اجرای همه‌ی سرویس‌ها با Docker روی سرورهای لینوکس؛ مدیریت انتشار، پایداری، پایش و رفع روزانه‌ی مشکلات.", "Run all services in Docker on Linux/VPS servers; manage releases, uptime, monitoring and day-to-day incident resolution.", "Exploitation de tous les services avec Docker sur des serveurs Linux/VPS ; gestion des mises en production, de la disponibilité, de la supervision et de la résolution quotidienne des incidents.", "تشغيل جميع الخدمات باستخدام Docker على خوادم Linux/VPS، وإدارة الإصدارات واستمرارية الخدمة والمراقبة ومعالجة الأعطال اليومية."),
        t("انتشار اپ موبایل در App Store و Google Play، و پشتیبانی رشد با Analytics، Search Console، Google Ads و تبلیغات تلگرام.", "Handle mobile distribution through Apple Developer and Google Play Console, and support growth with Analytics, Search Console, Google Ads and Telegram Ads.", "Publication des applications mobiles sur l’App Store et Google Play, et soutien à la croissance avec Analytics, Search Console, Google Ads et la publicité Telegram.", "نشر تطبيقات الهاتف على App Store وGoogle Play، ودعم النمو عبر Analytics وSearch Console وGoogle Ads وإعلانات Telegram."),
        t("استفاده از توسعه‌ی کمک‌گرفته از هوش مصنوعی، با مسئولیت کامل بازبینی کد، تست، استقرار و نگهداری بلندمدت.", "Use AI-assisted development while keeping full responsibility for code review, testing, deployment and long-term maintenance.", "Recours au développement assisté par l’IA, tout en gardant l’entière responsabilité de la relecture du code, des tests, du déploiement et de la maintenance à long terme.", "الاستعانة بالذكاء الاصطناعي في التطوير، مع تحمّل المسؤولية الكاملة عن مراجعة الشيفرة والاختبار والنشر والصيانة طويلة الأمد."),
      ],
    },
  ],
  projects: [
    { name: "AI Inference Gateway", url: "https://github.com/aysahajipour/datapd-gateway", stack: "ASP.NET Core 8 · vLLM · Redis · Prometheus", body: t("درگاه سازگار با OpenAI جلوی مدل‌های vLLM روی سرور اختصاصی؛ برنامه‌های موجود بدون تغییر کد کار می‌کنند. محدودیت درخواست با Redis، محافظت در برابر از کار افتادن مدل‌ها و سنجه‌های سرعت با Prometheus.", "OpenAI-compatible gateway in front of self-hosted vLLM models; existing OpenAI SDK clients work unchanged. Redis-backed rate limiting, circuit breakers for failing backends, Prometheus latency and throughput metrics.", "Passerelle compatible OpenAI placée devant des modèles vLLM auto-hébergés ; les applications existantes fonctionnent sans modifier leur code. Limitation des requêtes avec Redis, protection contre les pannes des modèles, et mesures de latence et de débit avec Prometheus.", "بوابة متوافقة مع OpenAI أمام نماذج vLLM المستضافة على خوادم خاصة، تعمل معها التطبيقات الحالية دون أي تعديل في الشيفرة. تتضمّن الحدّ من الطلبات عبر Redis، والحماية من تعطّل النماذج، وقياس زمن الاستجابة والإنتاجية عبر Prometheus.") },
    { name: "AI Chatbot Platform", stack: "Backend · Auth · Persistence · LLM", body: t("بک‌اند چت‌بات با احراز هویت کاربر، مدیریت گفت‌وگو، تاریخچه‌ی ماندگار و امکان تعویض ارائه‌دهنده‌ی مدل.", "Backend for user authentication, conversation management, persistent chat history and pluggable AI model providers.", "Back-end de chatbot avec authentification des utilisateurs, gestion des conversations, historique conservé et fournisseurs de modèles d’IA interchangeables.", "نظام خلفي لروبوت محادثة يشمل التحقق من هوية المستخدم وإدارة المحادثات وحفظ سجلّها الدائم وإمكانية تبديل مزوّد نموذج الذكاء الاصطناعي.") },
    { name: "LLM Benchmark Framework", stack: "Python · LLM evaluation", body: t("ابزار سنجش سرعت، ظرفیت و رفتار مدل‌ها در تنظیمات مختلف سرور، برای انتخاب درست مدل و سخت‌افزار.", "Tooling to measure latency, throughput and inference behaviour across models and serving setups to guide model and hardware choices.", "Outils pour mesurer la vitesse, la capacité et le comportement des modèles selon différentes configurations serveur, afin de bien choisir le modèle et le matériel.", "أدوات لقياس سرعة النماذج وسعتها وسلوكها في إعدادات خوادم مختلفة، لاختيار النموذج والأجهزة المناسبة.") },
  ],
  languages: [
    { name: t("انگلیسی", "English", "Anglais", "الإنجليزية"), level: t("تسلط کاری حرفه‌ای (IELTS 7.0)", "Professional working proficiency (IELTS 7.0)", "Maîtrise professionnelle (IELTS 7.0)", "إتقان مهني (IELTS 7.0)") },
    { name: t("فارسی", "Persian", "Persan", "الفارسية"), level: t("زبان مادری", "Native", "Langue maternelle", "اللغة الأم") },
    { name: t("فرانسوی", "French", "Français", "الفرنسية"), level: t("مسلط", "Fluent", "Courant", "بطلاقة") },
  ],
};

export const resumeUi = {
  label: t("— رزومه", "— Resume", "— CV", "— السيرة الذاتية"),
  nav: t("رزومه", "Resume", "CV", "السيرة الذاتية"),
  languages: t("زبان‌ها", "Languages", "Langues", "اللغات"),
  experience: t("سابقه‌ی کاری", "Experience", "Expérience", "الخبرة المهنية"),
  projects: t("پروژه‌های منتخب", "Selected projects", "Projets choisis", "مشاريع مختارة"),
  code: t("کد در GitHub", "Code on GitHub", "Code sur GitHub", "الشيفرة على GitHub"),
  name: t("آیسا حاجی‌پور", "Aisa Hajipour", "Aisa Hajipour", "آيسا حاجي بور"),
  skillsLink: t("همه‌ی مهارت‌ها با توضیح ساده", "All skills, explained simply", "Toutes les compétences, expliquées simplement", "جميع المهارات بشرح مبسّط"),
};
