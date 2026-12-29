import { brandName } from "@/lib/brand";
import { site } from "@/lib/site";
import { cheatSheets } from "@/lib/cheatsheets";
import { businessPages } from "@/lib/businessPages";
import { guides } from "@/lib/guides";
import { guides as englishGuides } from "@/editions/en/lib/guides";
import { businessPages as englishPages } from "@/editions/en/lib/businessPages";
import { demos } from "@/editions/en/lib/demos";
import { getDictionary } from "@/i18n";
import { formatToman, formatUsd, packages, usdOf, type PackageId } from "@/lib/packages";

export const dynamic = "force-static";

/**
 * /llms.txt (https://llmstxt.org): a plain-text summary that AI assistants
 * (ChatGPT, Claude, Perplexity, Gemini) can read and cite. English first,
 * because most international clients ask in English. Built from site.url,
 * so it follows a custom domain automatically.
 */
export function GET() {
  const u = (path: string) => `${site.url}${path}`;
  const price = (id: PackageId) => formatUsd(usdOf(id));
  const starter = packages.en.items.map(p => `- ${p.name}: from ${price(p.id)} (${p.time.toLowerCase()}). ${p.summary} Includes: ${p.base ? `${p.base.toLowerCase()} ` : ""}${p.includes.join("; ")}.`).join("\n") + `\n- ${packages.en.custom.name}: ${packages.en.custom.price.toLowerCase()}. ${packages.en.custom.summary} Examples: ${packages.en.custom.includes.slice(0, 3).join("; ")}.`;
  const body = `# Aisa Hajipour (آیسا حاجی‌پور)

> Freelance backend & AI infrastructure engineer and full-stack developer based in Iran (UTC+3:30), working remotely with clients worldwide in English, French and Persian. Builds custom websites, web apps, REST APIs, LLM chatbots (RAG) and self-hosted AI (vLLM), and deploys and runs them in production.

## Hire / contact

- Start a project (short brief, no sign-up; quotes within 24 hours): ${u("/en/#project-brief")}
- Email: ${site.email}
- WhatsApp: ${site.whatsapp}
${site.telegram ? `- Telegram: ${site.telegram}\n` : ""}- GitHub: ${site.github}
- Karlancer (Iranian freelance platform): ${site.karlancer}
- Services and starting prices (English): ${u("/en/#pricing")}
- Resume and experience: ${u("/en/#resume")}

## Starter packages (USD, fixed quote before work starts)

Details: ${u("/en/#pricing")}

${starter}

## Services

- AI chatbot on your data (RAG over documents, website or FAQ; OpenAI, Claude or open-source models). Included in the Website + Online System package (from ${price("platform")}); custom assistants quoted after review.
- Add AI to an existing product (summaries, translation, classification, smart search, with output validation and retries). Quote after review.
- Self-hosted LLM setup: open models on your own GPUs behind an OpenAI-compatible API (vLLM, API keys, rate limits, load balancing, Prometheus). Quote after review.
- Backend & REST API (ASP.NET Core, Go, FastAPI or Node.js; auth, database, payments, Docker deployment). Online systems from ${price("platform")}.
- Full-stack MVP (React/TypeScript frontend, backend, database, auth, admin and monitoring panels). Quote after review.
- Custom business websites and online shops (Next.js, technical SEO, Core Web Vitals). One-page sites from ${price("landing")}.
- Telegram bots and automation; deployment, fixing and maintenance (Docker, Linux/VPS).

## Shipped work (in production)

- [AsllMarket](${u("/en/work/asllmarket/")}): B2B export marketplace connecting foreign buyers with Iranian suppliers; escrow payments, AI translation with validation, product and supplier search. Sites: https://asllmarket.com/ (international) and https://asllmarket.ir/ (Persian). Stack: Go, PostgreSQL, LLM, Docker.
- [VitMeet](${u("/en/work/vitmeet/")}): ChatGPT-style AI assistant that runs fully on-premises (self-hosted models with vLLM), with an admin panel and a monitoring panel. https://vitmeet.ir/
- Woodzy Home: online shop for wooden furniture, with made-to-order pieces (Persian). https://woodzyhome.ir/
- AI inference gateway: OpenAI-compatible gateway in front of a vLLM GPU cluster, with routing, circuit breakers, Redis rate limiting and Prometheus metrics. https://github.com/aysahajipour/datapd-gateway

## Skills

C#, ASP.NET Core 8, Python, FastAPI, Go, Node.js, TypeScript, React, Next.js, PostgreSQL, SQL Server, Redis, Docker, Linux, Prometheus, vLLM, OpenAI-compatible APIs, RAG, embeddings, LLM evaluation, technical SEO. Every skill is explained in plain language for non-technical readers at ${u("/en/#capabilities")}.

## Pages

- [English home](${u("/en/")}) · [Français](${u("/fr/")}) · [العربية](${u("/ar/")}) · [فارسی](${u("/")})
- Every page below also exists in English, French and Arabic: put /en, /fr or /ar in front of its address.
- [Website cost and price calculator](${u("/en/price/")}): starting prices, what changes the price, FAQ.
- [Website guides by business type](${u("/en/website/")}): needed features, fitting package, starting price and preparation list:
${englishPages.map((b, i) => `  - [${b.title}](${u(`/en/website/${b.slug}/`)}) · [${businessPages[i].title}](${u(`/website/${b.slug}/`)})`).join("\n")}
- [Guides before ordering a website](${u("/en/guide/")}):
${englishGuides.map((g, i) => `  - [${g.title}](${u(`/en/guide/${g.slug}/`)}) · [${guides[i].title}](${u(`/guide/${g.slug}/`)})`).join("\n")}
- [Live demo studio](${u("/en/demo/")}): build a live preview of a restaurant, clinic, online shop, real-estate, hotel, fitness, beauty salon, law firm, interior design or education website. 10 kinds of business, 3 different designs each (30 in total), with the visitor's own business name on it. Free account needed to open a sample. Designs:
${demos.map(d => `  - ${d.slug}: ${d.looks.map(l => l.name).join(", ")}`).join("\n")}
- [Free programming cheat sheets](${u("/en/free/")}): ${cheatSheets.length} downloadable sheets (terminal, Git, Python strings, Regex, Docker, Flexbox, HTTP, SQL JOINs, APIs, networking, data structures, OOP, frontend interview questions, frontend roadmap), each with a text version.
- [Programming challenges with answers](${u("/en/challenges/")})
- [Full code from the Instagram reels](${u("/en/code/")}): BFS and Dijkstra in Python, a small café page in HTML and CSS.

## خلاصه‌ی فارسی

آیسا حاجی‌پور (${brandName}) طراح سایت و توسعه‌دهنده‌ی فول‌استک در ایران است و برای کسب‌وکارها سایت معرفی، فروشگاه آنلاین، سیستم نوبت‌دهی و چت‌بات هوش مصنوعی می‌سازد. قیمت قطعی و زمان تحویل پیش از شروع کار کتبی اعلام می‌شود. برای ۱۰ نوع کسب‌وکار، هر کدام ۳ طراحی متفاوت آماده است که با ثبت‌نام رایگان باز می‌شود و مشتری اسم خودش را رویش می‌بیند: ${u("/demo/")} · ثبت سفارش: ${u("/#project-brief")} · تلفن و واتساپ: ${site.phone}

${packages.fa.items.map(p => `- ${p.name}: از ${formatToman(p.id, "fa")} (${p.time}). ${p.summary}`).join("\n")}

### سؤال‌های رایج

${getDictionary("fa").faq.items.map(f => `- ${f.q} ${f.a}`).join("\n")}

## Optional

- Pages under /showcase/ are concept demos for fictional businesses, not real clients.
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
