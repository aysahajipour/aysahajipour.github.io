import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpLeft, ExternalLink, MessageCircle, Send, UserRound } from "lucide-react";
import { sameAs, site } from "@/lib/site";
import { getDictionary, localeMeta, localePath, type Locale } from "@/i18n";
import { HashLanding, LazyStudioEffects, RestAway } from "./LazyClient";
import ProjectBrief from "./ProjectBrief";
import HeroBuild from "./HeroBuild";
import RealProjects from "./RealProjects";
import WoodzyBanner from "./WoodzyBanner";
import ResumeSection from "./ResumeSection";
import StarterPackages from "./StarterPackages";
import Capabilities from "./Capabilities";
import Testimonials from "./Testimonials";
import { businessPages } from "@/lib/businessPages";
import { packagesFor, tierPrices, usdOf } from "@/lib/packages";
import { allSkills, num } from "@/lib/skills";
import { homeUi, sectionKickers, type SectionKey } from "@/lib/sections";
import { woodzy } from "@/lib/woodzy";
import { testimonials } from "@/lib/testimonials";
import { panelEnabled } from "@/lib/panel/backend";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import SoundToggle from "./SoundToggle";
import TechMarquee from "./TechMarquee";
import MobileMenu from "./MobileMenu";
import "./order-callout.css";
import "./home-v2.css";
import "./hero-code.css";
import "./brand-theme.css";
import "./neon-theme.css";
import "./typography-polish.css";
import "./homepage-polish.css";
import "./i18n-layout.css";
import "./color-system.css";
import "./code-theme.css";
import "./neon.css";
import "./home-layout.css";
import "./scroll-motion.css";
import "./studio-effects.css";
import "./phone.css";
import "./polish.css";

/** `opening` and `stage` exist only on the Persian page. They come in from (fa)/page.tsx, so the scripts and styles of
 *  the sample-site stage are not downloaded on the English, French and Arabic pages, which never show them. */
export default function HomePage({ lang, opening, stage }: { lang: Locale; opening?: ReactNode; stage?: ReactNode }) {
  const t = getDictionary(lang);
  const home = `${site.url}${localePath(lang, "/")}`;
  const inLanguage = localeMeta[lang].bcp47;
  const demoHref = "/demo/";
  const person = `${site.url}/#person`;
  // The currency shown on the page. Schema.org needs an ISO code, so Toman becomes rial (×10).
  const money = lang === "fa" ? "IRR" : "USD";
  const pk = packagesFor(lang);
  const structuredData = { "@context": "https://schema.org", "@graph": [
    { "@type": "Person", "@id": person, name: lang === "fa" ? site.name : site.nameEn, alternateName: [...new Set([site.nameEn, site.name, "Aysa Hajipour", "aysahajipour"])].filter(n => n !== (lang === "fa" ? site.name : site.nameEn)), givenName: "Aisa", familyName: "Hajipour", url: `${site.url}/`, mainEntityOfPage: home, image: `${site.url}/opengraph-image.png`, email: `mailto:${site.email}`, telephone: site.phoneIntl, sameAs, jobTitle: t.meta.jobTitle, description: t.meta.description, knowsLanguage: site.languages, address: { "@type": "PostalAddress", addressCountry: "IR" }, workLocation: { "@type": "Place", name: "Remote" }, knowsAbout: ["Web development", "Full-stack development", "Backend development", "React", "Next.js", "TypeScript", "Node.js", "C#", "ASP.NET Core", "Python", "FastAPI", "Go", "PostgreSQL", "Redis", "Docker", "Linux", "REST API development", "Large language models", "vLLM", "Retrieval-augmented generation", "LLM integration", "AI infrastructure", "Prometheus", "Technical SEO", "Core Web Vitals", ...allSkills.map(k => k.name)].filter((v, i, a) => a.indexOf(v) === i) },
    { "@type": "ProfessionalService", "@id": `${site.url}/#service`, name: `${t.meta.name} — ${t.meta.serviceName}`, url: `${site.url}/`, image: `${site.url}/opengraph-image.png`, description: t.meta.description, founder: { "@id": person }, email: site.email, telephone: site.phoneIntl, areaServed: [{ "@type": "Country", name: "Iran" }, { "@type": "Place", name: "Worldwide" }], knowsLanguage: site.languages, priceRange: "$$", address: { "@type": "PostalAddress", addressCountry: "IR" }, sameAs,
      ...(pk ? { makesOffer: pk.items.map(item => ({ "@type": "Offer", name: item.name, description: item.summary, url: `${home}#pricing`, priceCurrency: money, priceSpecification: { "@type": "PriceSpecification", minPrice: lang === "fa" ? tierPrices[item.id] * 10 : usdOf(item.id), priceCurrency: money }, itemOffered: { "@type": "Service", name: item.name, provider: { "@id": person } } })) } : {}),
      hasOfferCatalog: { "@type": "OfferCatalog", name: t.meta.servicesCatalog, itemListElement: t.schemaServices.map(s => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.description, provider: { "@id": person } } })) } },
    { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.shortName, alternateName: [site.name, site.nameEn], url: `${site.url}/`, inLanguage: ["fa-IR", "en", "fr", "ar"], publisher: { "@id": person }, about: { "@id": person } },
    { "@type": "ProfilePage", "@id": `${home}#profile`, url: home, name: `${t.meta.name} | ${t.meta.titleSuffix}`, inLanguage, isPartOf: { "@id": `${site.url}/#website` }, mainEntity: { "@id": person } },
    ...(lang === "fa" ? [{ "@type": "ItemList", "@id": `${home}#sample-sites`, name: "نمونه‌سایت‌های آماده برای هر کسب‌وکار، هر کدام در سه طراحی", numberOfItems: businessPages.length, itemListElement: businessPages.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.title, url: `${site.url}/website/${b.slug}/` })) }] : []),
    { "@type": "FAQPage", "@id": `${home}#faq`, inLanguage, mainEntity: t.faq.items.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ] };
  const n = t.nav;
  const fa = lang === "fa";
  const order: SectionKey[] = lang === "fa"
    ? ["concepts", "projects", "capabilities", ...(pk ? ["pricing" as const] : []), ...(testimonials.length ? ["testimonials" as const] : []), "brief", "faq"]
    : ["projects", "capabilities", ...(pk ? ["pricing" as const] : []), "resume", ...(testimonials.length ? ["testimonials" as const] : []), "brief", "faq"];
  const k = sectionKickers(order, lang);
  const conceptCount = num(t.showcase.items.length, lang);
  const legal = (path: string) => localePath(lang, path);
  // Every "order a project" button leads to the brief form on this page; the Persian panel stays one tap away.
  const orderHref = "#project-brief";
  const accountHref = panelEnabled && lang === "fa" ? "/account/" : undefined;
  // Everything below the hero sits in its own <Suspense> boundary: the HTML is complete, but React hydrates
  // those boundaries after the header and hero, in short low-priority slices instead of one long task.
  return <main className="studio-home" id="top">
    {opening}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    <a className="skip-link" href="#main-content">{t.common.skip}</a>
    <div className="v2-dark-top">
      <header className="v2-header v2-wrap">
        <Link prefetch={false} href={localePath(lang, "/")} className="v2-logo"><span className="v2-logo-mark" aria-hidden="true">&lt;/&gt;</span><span className="v2-logo-text" aria-hidden="true">limestack<b>.dev</b></span><span className="sr-only">{t.common.homeAria}</span></Link>
        <nav className="v2-nav" aria-label={t.common.mainNav}>{lang === "fa" && <a href="#work">{n.demos}</a>}<a href="#projects">{n.projects}</a>{pk && <a href="#pricing">{homeUi.pricingNav[lang]}</a>}{lang !== "fa" && <a href="#resume">{n.about}</a>}<a href="#faq">{homeUi.faqNav[lang]}</a></nav>
        <div className="v2-header-actions">
          <SoundToggle lang={lang}/><ThemeToggle lang={lang}/><LanguageSwitcher lang={lang} path="/" label={t.common.chooseLanguage}/>
          {accountHref && <Link prefetch={false} href={accountHref} className="v2-header-account" aria-label={t.order.account} title={t.order.account}><UserRound size={19}/></Link>}
          <a href={orderHref} className="v2-header-contact v2-header-order">{n.start} <ArrowUpLeft size={17}/></a>
          <MobileMenu lang={lang} orderHref={orderHref} accountHref={accountHref}
            labels={{ open: t.common.openMenu, close: t.common.closeMenu, nav: t.common.mobileNav, ready: t.common.menuReady, start: n.start, account: t.order.account, chooseLanguage: t.common.chooseLanguage }}
            groups={[
              { title: t.common.menuWork, items: [{ href: "#projects", label: n.projects, icon: "projects" }, ...(lang === "fa" ? [{ href: "#work", label: n.demos, icon: "demos" as const }] : []), { href: "#pricing", label: homeUi.pricingNav[lang], icon: "price" }] },
              { title: t.common.menuMe, items: [...(lang !== "fa" ? [{ href: "#resume", label: n.about, icon: "about" as const }] : []), { href: "#faq", label: homeUi.faqNav[lang], icon: "faq" }, { href: "#project-brief", label: n.contact, icon: "contact" }, { href: site.whatsapp, label: lang === "fa" ? "واتساپ" : "WhatsApp", icon: "chat" }] },
            ]}/>
        </div>
      </header>
      <section className="v2-hero v2-wrap" id="main-content"><div className="v2-hero-copy"><div className="v2-kicker" aria-hidden="true"><span className="v2-live-dot"/> {homeUi.heroKicker[lang]}</div><h1>{t.hero.titleA} <em>{t.hero.titleB}<span className="v2-cursor" aria-hidden="true"/></em></h1><p>{t.hero.introAfterName}</p><div className="v2-hero-buttons"><a href="#project-brief" className="v2-primary">{n.start} <ArrowDownLeft size={18}/></a><a href="#projects" className="v2-ghost">{t.hero.seeWork} <ArrowDownLeft size={17}/></a></div><ul className="v2-hero-live">{([["AsllMarket", t.hero.liveMarket, "asllmarket"], ["VitMeet", t.hero.liveAssistant, "vitmeet"]] as const).map(([name, note, slug]) => <li key={slug}><Link prefetch={false} href={localePath(lang, `/work/${slug}/`)}><b dir="ltr">{name}</b> <span>{note}</span> <i>{t.hero.live}</i></Link></li>)}<li><a href={woodzy.url} target="_blank" rel="noopener"><b dir="ltr">{woodzy.name}</b> <span>{woodzy.note[lang]}</span> <i>{t.hero.live}</i></a></li></ul><p className="v2-hero-proof">{t.hero.reply}</p></div><div className="v2-hero-art"><HeroBuild lang={lang}/></div></section>
      <TechMarquee/>
    </div>
    <Suspense><WoodzyBanner lang={lang}/></Suspense>
    {lang === "fa" && <Suspense><section className="v2-work" id="work"><div className="v2-wrap"><div className="v2-section-label"><span aria-hidden="true">{k("concepts")}</span><span>{t.work.label.replace("{n}", conceptCount)}</span></div><div className="v2-work-heading"><h2>{t.work.titleA} <em>{t.work.titleB}</em></h2><div className="v2-work-guide"><p>{t.work.guide.replace("{n}", conceptCount)}</p>{t.showcase.demoLanguageNote && <p className="lang-note-block">{t.showcase.demoLanguageNote}</p>}<Link prefetch={false} href={demoHref} className="v2-all-demos">{t.work.all} <ArrowUpLeft size={17}/></Link></div></div><div className="work-play">{stage}</div><nav className="v2-business-links" aria-label="راهنمای سایت هر کسب‌وکار"><span>امکانات و هزینه‌ی سایت برای:</span>{businessPages.map(b => <Link key={b.slug} prefetch={false} href={`/website/${b.slug}/`}>{b.name}</Link>)}</nav></div></section></Suspense>}
    <Suspense><RealProjects lang={lang} kicker={k("projects")} after={<aside className="v2-mini-brief" aria-labelledby="mini-brief-title"><p><strong id="mini-brief-title">{homeUi.miniTitle[lang]}</strong><span>{homeUi.miniBody[lang]}</span></p><a href="#project-brief" className="v2-primary">{n.start} <ArrowDownLeft size={18} aria-hidden="true"/></a></aside>}/></Suspense>
    <Suspense><Capabilities lang={lang} t={t.capabilities} kicker={k("capabilities")}/></Suspense>
    <Suspense><StarterPackages lang={lang} kicker={k("pricing")}/></Suspense>
    {lang !== "fa" && <Suspense><ResumeSection lang={lang} kicker={k("resume")}/></Suspense>}
    <Suspense><Testimonials lang={lang} kicker={k("testimonials")}/></Suspense>
    <Suspense><ProjectBrief t={t.brief} lang={lang} kicker={k("brief")}/></Suspense>
    <Suspense>{accountHref && <p className="brief-account-line"><Link prefetch={false} href={accountHref}>{t.order.trackLine} <ArrowUpLeft size={15} aria-hidden="true"/></Link></p>}</Suspense>
    <Suspense><section className="v2-faq v2-wrap" id="faq"><div className="v2-section-label"><span aria-hidden="true">{k("faq")}</span><span>{t.faq.label}</span></div><div className="v2-faq-grid"><div><h2>{t.faq.titleA} <em>{t.faq.titleB}</em></h2><p>{t.faq.body}</p></div><div className="v2-faq-list">{t.faq.items.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></div></section></Suspense>
    <Suspense><section className="v2-contact v2-contact-slim" id="contact" aria-label={t.nav.contact}><div className="v2-wrap"><div className="v2-contact-info"><a href={`mailto:${site.email}`}>{site.email} <ArrowUpLeft size={17}/></a><a href={`tel:${site.phoneIntl}`} dir="ltr">{lang === "fa" ? site.phone : site.phoneIntl}</a><a href={site.whatsapp} target="_blank" rel="noopener noreferrer">{fa ? "واتساپ" : "WhatsApp"} <MessageCircle size={16}/></a>{site.telegram && <a href={site.telegram} target="_blank" rel="noopener noreferrer">{fa ? "تلگرام" : "Telegram"} <Send size={16}/></a>}<a href={site.instagram} target="_blank" rel="noopener noreferrer">{fa ? "اینستاگرام" : "Instagram"} <ExternalLink size={16}/></a><a href={site.github} target="_blank" rel="noopener noreferrer">{fa ? "گیت‌هاب" : "GitHub"} <ExternalLink size={16}/></a>{site.linkedin && <a href={site.linkedin} target="_blank" rel="noopener noreferrer">{fa ? "لینکدین" : "LinkedIn"} <ExternalLink size={16}/></a>}{lang === "fa" && <a href={site.karlancer} target="_blank" rel="noopener noreferrer">کارلنسر <ExternalLink size={16}/></a>}</div></div></section></Suspense>
    <Suspense><footer className="v2-footer"><div className="v2-wrap"><Link prefetch={false} href={localePath(lang, "/")} className="v2-logo"><span className="v2-logo-mark" aria-hidden="true">&lt;/&gt;</span><span className="v2-logo-text" aria-hidden="true">limestack<b>.dev</b></span><span className="sr-only">{t.common.homeAria}</span></Link><span>© {new Date().getFullYear()} {t.footer.rights}</span><Link prefetch={false} href={legal("/privacy/")}>{t.footer.privacy}</Link><Link prefetch={false} href={legal("/terms/")}>{t.footer.terms}</Link><a href="#top">{t.footer.top}</a></div></footer></Suspense>
    <HashLanding/>
    <RestAway/>
    <LazyStudioEffects/>
  </main>;
}
