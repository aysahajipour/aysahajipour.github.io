/**
 * Public resume content (from the owner's freelance resume). Only what a
 * public freelance CV normally shows: no address, ID or birth date.
 * Strings are { fa, en } so other locales can be added.
 */
import type { Text } from "./skills";

const t = (fa: string, en: string): Text => ({ fa, en });

export const resumePdf = "/resume/Aisa_Hajipour_Resume.pdf";

export const resume = {
  headline: t("مهندس بک‌اند و زیرساخت هوش مصنوعی · توسعه‌دهندهٔ فول‌استک", "Backend & AI Infrastructure Engineer · Full-Stack Developer"),
  availability: t("دورکاری / فریلنس · UTC+3:30 · هم‌پوشانی منعطف با اروپا و شرق آمریکا", "Remote / Freelance · UTC+3:30 · flexible overlap with EU & US-East"),
  summary: t(
    "نرم‌افزار را از طراحی تا انتشار و نگهداری، سرتاسری می‌سازم و اداره می‌کنم. مالک تنهای محصولات در حال اجرا بوده‌ام: سرویس‌های بک‌اند، رابط React، اتصال مدل‌های زبانی، پرداخت، استقرار با Docker روی لینوکس و پایش. تخصصم زیرساخت هوش مصنوعی است: اجرای مدل روی سرور اختصاصی با vLLM، درگاه‌های سازگار با OpenAI، RAG و سنجش مدل‌ها، روی بک‌اند ASP.NET Core و Python. مشتری را از یک ایدهٔ خام تا MVP منتشرشده و پایش‌شده می‌رسانم و برای نگهداری کنارش می‌مانم.",
    "Full-stack engineer who designs, ships and operates production software end to end. Sole owner of live products covering backend services, React frontends, LLM integrations, payment flows, Docker/Linux deployments and monitoring. Specialised in LLM infrastructure (self-hosted inference with vLLM, OpenAI-compatible gateways, RAG pipelines and model benchmarking) on ASP.NET Core and Python backends. Comfortable taking a client from a rough idea to a deployed, monitored MVP, and staying on to maintain it.",
  ),
  experience: [
    {
      role: t("توسعه‌دهندهٔ فول‌استک و مسئول محیط عملیاتی", "Full-Stack Developer & Production Owner"),
      org: "DataPd",
      period: t("ژوئیهٔ ۲۰۲۴ تا امروز", "Jul 2024 – Present"),
      place: t("تهران (امکان دورکاری)", "Tehran (remote-capable)"),
      points: [
        t("طراحی و ساخت سرتاسری VitMeet: اپلیکیشن اصلی، پنل مدیریت کامل و پنل پایش اختصاصی؛ و ادامهٔ توسعه و اداره‌اش در محیط واقعی.", "Designed and built VitMeet end to end: core app, full admin panel and a dedicated monitoring panel; continue to own its development and production operations."),
        t("توسعه و اداره AsllMarket: امکانات محصول، سرویس‌های هوش مصنوعی، جست‌وجو و یافتن مشتری، و اتصال درگاه پرداخت.", "Develop and operate AsllMarket: product features, AI services, search and customer-discovery workflows, and payment-gateway integration."),
        t("اجرای همهٔ سرویس‌ها با Docker روی سرورهای لینوکس؛ مدیریت انتشار، پایداری، پایش و رفع روزانهٔ مشکلات.", "Run all services in Docker on Linux/VPS servers; manage releases, uptime, monitoring and day-to-day incident resolution."),
        t("انتشار اپ موبایل در App Store و Google Play، و پشتیبانی رشد با Analytics، Search Console، Google Ads و تبلیغات تلگرام.", "Handle mobile distribution through Apple Developer and Google Play Console, and support growth with Analytics, Search Console, Google Ads and Telegram Ads."),
        t("استفاده از توسعهٔ کمک‌گرفته از هوش مصنوعی، با مسئولیت کامل بازبینی کد، تست، استقرار و نگهداری بلندمدت.", "Use AI-assisted development while keeping full responsibility for code review, testing, deployment and long-term maintenance."),
      ],
    },
  ],
  projects: [
    { name: "AI Inference Gateway", stack: "ASP.NET Core 8 · vLLM · Redis · Prometheus", body: t("درگاه سازگار با OpenAI جلوی مدل‌های vLLM روی سرور اختصاصی؛ برنامه‌های موجود بدون تغییر کد کار می‌کنند. محدودیت درخواست با Redis، محافظت در برابر از کار افتادن مدل‌ها و سنجه‌های سرعت با Prometheus.", "OpenAI-compatible gateway in front of self-hosted vLLM models; existing OpenAI SDK clients work unchanged. Redis-backed rate limiting, circuit breakers for failing backends, Prometheus latency and throughput metrics.") },
    { name: "AI Chatbot Platform", stack: "Backend · Auth · Persistence · LLM", body: t("بک‌اند چت‌بات با احراز هویت کاربر، مدیریت گفت‌وگو، تاریخچهٔ ماندگار و امکان تعویض ارائه‌دهندهٔ مدل.", "Backend for user authentication, conversation management, persistent chat history and pluggable AI model providers.") },
    { name: "LLM Benchmark Framework", stack: "Python · LLM evaluation", body: t("ابزار سنجش سرعت، ظرفیت و رفتار مدل‌ها در تنظیمات مختلف سرور، برای انتخاب درست مدل و سخت‌افزار.", "Tooling to measure latency, throughput and inference behaviour across models and serving setups to guide model and hardware choices.") },
  ],
  languages: [
    { name: t("انگلیسی", "English"), level: t("حرفه‌ای (IELTS 7.0)", "Professional (IELTS 7.0)") },
    { name: t("فارسی", "Persian"), level: t("زبان مادری", "Native") },
    { name: t("فرانسوی", "French"), level: t("مسلط", "Fluent") },
  ],
  education: t("کارشناسی معماری، دانشگاه آزاد اسلامی واحد تهران شمال", "B.Arch, Islamic Azad University, Tehran North Branch"),
};

export const resumeUi = {
  label: t("— رزومه", "— Resume"),
  nav: t("رزومه", "Resume"),
  download: t("دانلود رزومهٔ کامل (PDF، انگلیسی)", "Download full resume (PDF)"),
  languages: t("زبان‌ها", "Languages"),
  education: t("تحصیلات", "Education"),
  experience: t("سابقهٔ کاری", "Experience"),
  projects: t("پروژه‌های منتخب", "Selected projects"),
  skillsLink: t("همهٔ مهارت‌ها با توضیح ساده", "All skills, explained simply"),
};
