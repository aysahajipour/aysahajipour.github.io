import { Suspense } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpLeft, Check, ExternalLink, Github, MessageCircle, Send, UserRound } from "lucide-react";
import { sameAs, site } from "@/lib/site";
import { getDictionary, localeMeta, localePath, type Locale } from "@/i18n";
import { HashLanding, LazyHomeShowcase } from "./LazyClient";
import ProjectBrief from "./ProjectBrief";
// The section CSS is imported here, not in the views: the lazy client chunks reuse the views, and a CSS import
// there would re-insert the stylesheet at the end of <head> on swap, change the cascade and shift the layout.
import "./showcase-redesign.css";
import ShowcaseView from "./ShowcaseView";
import HeroCodeWindow from "./HeroCodeWindow";
import RealProjects from "./RealProjects";
import ResumeSection from "./ResumeSection";
import StarterPackages from "./StarterPackages";
import Testimonials from "./Testimonials";
import { packagesFor, usdOf } from "@/lib/packages";
import { allSkills, num, pick } from "@/lib/skills";
import { aboutFacts, homeUi, sectionKickers, type SectionKey } from "@/lib/sections";
import { testimonials } from "@/lib/testimonials";
import { resumeUi } from "@/lib/resume";
import OrderFab, { MobileCtaBar } from "./OrderFab";
import { panelEnabled } from "@/lib/panel/backend";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import LocalePreference from "./LocalePreference";
import SignupPrompt from "./SignupPrompt";
import MobileMenu from "./MobileMenu";
import "./home-v2.css";
import "./hero-code.css";
import "./brand-theme.css";
import "./neon-theme.css";
import "./typography-polish.css";
import "./homepage-polish.css";
import "./i18n-layout.css";
import "./color-system.css";
import "./code-theme.css";

export default function HomePage({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const home = `${site.url}${localePath(lang, "/")}`;
  const inLanguage = localeMeta[lang].bcp47;
  const demoHref = "/demo/";
  const person = `${site.url}/#person`;
  const pk = packagesFor(lang);
  const structuredData = { "@context": "https://schema.org", "@graph": [
    { "@type": "Person", "@id": person, name: lang === "fa" ? site.name : site.nameEn, alternateName: [...new Set([site.nameEn, site.name, "Aysa Hajipour", "aysahajipour"])].filter(n => n !== (lang === "fa" ? site.name : site.nameEn)), givenName: "Aisa", familyName: "Hajipour", url: `${site.url}/`, mainEntityOfPage: home, image: `${site.url}/opengraph-image.png`, email: `mailto:${site.email}`, telephone: site.phoneIntl, sameAs, jobTitle: t.meta.jobTitle, description: t.meta.description, knowsLanguage: site.languages, address: { "@type": "PostalAddress", addressCountry: "IR" }, workLocation: { "@type": "Place", name: "Remote" }, knowsAbout: ["Web development", "Full-stack development", "Backend development", "React", "Next.js", "TypeScript", "Node.js", "C#", "ASP.NET Core", "Python", "FastAPI", "Go", "PostgreSQL", "Redis", "Docker", "Linux", "REST API development", "Large language models", "vLLM", "Retrieval-augmented generation", "LLM integration", "AI infrastructure", "Prometheus", "Technical SEO", "Core Web Vitals", ...allSkills.map(k => k.name)].filter((v, i, a) => a.indexOf(v) === i) },
    { "@type": "ProfessionalService", "@id": `${site.url}/#service`, name: `${t.meta.name} — ${t.meta.serviceName}`, url: `${site.url}/`, image: `${site.url}/opengraph-image.png`, description: t.meta.description, founder: { "@id": person }, email: site.email, telephone: site.phoneIntl, areaServed: [{ "@type": "Country", name: "Iran" }, { "@type": "Place", name: "Worldwide" }], availableLanguage: ["Persian", "English", "French", "Arabic"], knowsLanguage: site.languages, priceRange: "$$", sameAs,
      ...(pk ? { makesOffer: pk.items.map(item => ({ "@type": "Offer", name: item.name, description: item.summary, url: `${home}#pricing`, priceCurrency: "USD", priceSpecification: { "@type": "PriceSpecification", minPrice: usdOf(item.id), priceCurrency: "USD" }, itemOffered: { "@type": "Service", name: item.name, provider: { "@id": person } } })) } : {}),
      hasOfferCatalog: { "@type": "OfferCatalog", name: t.meta.servicesCatalog, itemListElement: t.schemaServices.map(s => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.description, provider: { "@id": person } } })) } },
    { "@type": "WebSite", "@id": `${site.url}/#website`, name: lang === "fa" ? site.name : site.nameEn, alternateName: lang === "fa" ? site.nameEn : site.name, url: `${site.url}/`, inLanguage: ["fa-IR", "en", "fr", "ar"], publisher: { "@id": person }, about: { "@id": person } },
    { "@type": "ProfilePage", "@id": `${home}#profile`, url: home, name: `${t.meta.name} | ${t.meta.titleSuffix}`, inLanguage, isPartOf: { "@id": `${site.url}/#website` }, mainEntity: { "@id": person } },
    { "@type": "FAQPage", "@id": `${home}#faq`, inLanguage, mainEntity: t.faq.items.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ] };
  const n = t.nav;
  const order: SectionKey[] = lang === "fa"
    ? ["concepts", "projects", ...(pk ? ["pricing" as const] : []), "about", ...(testimonials.length ? ["testimonials" as const] : []), "faq", "brief"]
    : ["projects", ...(pk ? ["pricing" as const] : []), "resume", ...(testimonials.length ? ["testimonials" as const] : []), "faq", "brief"];
  const k = sectionKickers(order, lang);
  const conceptCount = num(t.showcase.items.length, lang);
  const legal = (path: string) => localePath(lang, path);
  // Every "order a project" button leads to the brief form on this page; the Persian panel stays one tap away.
  const orderHref = "#project-brief";
  const accountHref = panelEnabled && lang === "fa" ? "/account/" : undefined;
  const demoNote = t.common.persianOnly ? <span className="fa-badge" title={t.common.persianOnly} aria-label={`(${t.common.persianOnly})`}>FA</span> : null;
  // Everything below the hero sits in its own <Suspense> boundary: the HTML is complete, but React hydrates
  // those boundaries after the header and hero, in short low-priority slices instead of one long task.
  return <main className="studio-home" id="top">
    {lang === "fa" && <LocalePreference lang={lang} path="/"/>}
    {lang === "fa" && <SignupPrompt/>}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    <a className="skip-link" href="#main-content">{t.common.skip}</a>
    <div className="v2-dark-top">
      <header className="v2-header v2-wrap">
        <Link href={localePath(lang, "/")} className="v2-logo"><span className="v2-logo-mark" aria-hidden="true">&lt;/&gt;</span><span className="v2-logo-text" aria-hidden="true">limestack<b>.dev</b></span><span className="sr-only">{t.common.homeAria}</span></Link>
        <nav className="v2-nav" aria-label={t.common.mainNav}>{lang === "fa" && <a href="#work">{n.demos}</a>}<a href="#projects">{n.projects}</a>{pk && <a href="#pricing">{homeUi.pricingNav[lang]}</a>}<a href={lang === "fa" ? "#about" : "#resume"}>{n.about}</a><a href="#faq">{homeUi.faqNav[lang]}</a></nav>
        <div className="v2-header-actions">
          <ThemeToggle lang={lang}/><LanguageSwitcher lang={lang} path="/" label={t.common.chooseLanguage}/>
          {accountHref && <Link prefetch={false} href={accountHref} className="v2-header-account" aria-label={t.order.account} title={t.order.account}><UserRound size={19}/></Link>}
          <a href={orderHref} className="v2-header-contact v2-header-order">{n.start} <ArrowUpLeft size={17}/></a>
          <MobileMenu lang={lang} orderHref={orderHref} accountHref={accountHref}
            labels={{ open: t.common.openMenu, close: t.common.closeMenu, nav: t.common.mobileNav, ready: t.common.menuReady, start: n.start, account: t.order.account, chooseLanguage: t.common.chooseLanguage }}
            groups={[
              { title: t.common.menuWork, items: [{ href: "#projects", label: n.projects, icon: "projects" }, ...(lang === "fa" ? [{ href: "#work", label: n.demos, icon: "demos" as const }] : []), { href: "#pricing", label: homeUi.pricingNav[lang], icon: "approach" }] },
              { title: t.common.menuMe, items: [{ href: lang === "fa" ? "#about" : "#resume", label: n.about, icon: "about" }, { href: "#faq", label: homeUi.faqNav[lang], icon: "approach" }, { href: "#project-brief", label: n.contact, icon: "contact" }] },
            ]}/>
        </div>
      </header>
      <section className="v2-hero v2-wrap" id="main-content"><div className="v2-hero-copy"><div className="v2-kicker" aria-hidden="true"><span className="v2-live-dot"/> {homeUi.heroKicker[lang]}</div><h1>{t.hero.titleA} <em>{t.hero.titleB}<span className="v2-cursor" aria-hidden="true"/></em></h1><p>{t.hero.introAfterName}</p><div className="v2-hero-buttons"><a href="#project-brief" className="v2-primary">{n.start} <ArrowDownLeft size={18}/></a><a href="#projects" className="v2-ghost">{t.hero.seeWork} <ArrowDownLeft size={17}/></a></div><p className="v2-hero-proof">{t.hero.proof}</p></div><div className="v2-hero-art"><HeroCodeWindow t={t.hero}/></div></section>
    </div>
    {lang === "fa" && <Suspense><section className="v2-work" id="work"><div className="v2-wrap"><div className="v2-section-label"><span aria-hidden="true">{k("concepts")}</span><span>{t.work.label.replace("{n}", conceptCount)}</span></div><div className="v2-work-heading"><h2>{t.work.titleA} <em>{t.work.titleB}</em></h2><div className="v2-work-guide"><p>{t.work.guide.replace("{n}", conceptCount)}</p>{t.showcase.demoLanguageNote && <p className="lang-note-block">{t.showcase.demoLanguageNote}</p>}<Link prefetch={false} href={demoHref} className="v2-all-demos">{t.work.all} <ArrowUpLeft size={17}/></Link></div></div><LazyHomeShowcase t={t.showcase} lang={lang}><ShowcaseView t={t.showcase} lang={lang} index={2}/></LazyHomeShowcase></div></section></Suspense>}
    <Suspense><RealProjects lang={lang} kicker={k("projects")} after={<aside className="v2-mini-brief" aria-labelledby="mini-brief-title"><p><strong id="mini-brief-title">{homeUi.miniTitle[lang]}</strong><span>{homeUi.miniBody[lang]}</span></p><a href="#project-brief" className="v2-primary">{n.start} <ArrowDownLeft size={18} aria-hidden="true"/></a></aside>}/></Suspense>
    <Suspense><StarterPackages lang={lang} kicker={k("pricing")}/></Suspense>
    {lang !== "fa" && <Suspense><ResumeSection lang={lang} kicker={k("resume")}/></Suspense>}
    {lang === "fa" && <Suspense><section className="v2-about" id="about"><div className="v2-wrap v2-about-grid"><div className="v2-about-graphic about-code-card" aria-hidden="true"><div className="about-code-top"><span><i/><i/><i/></span><small>about.ts</small><b>↗</b></div><div className="about-code-body"><span className="about-code-line"><small>01</small><code><em>const</em> developer = &#123;</code></span><span className="about-code-line"><small>02</small><code>&nbsp;&nbsp;role: <strong>"Full-Stack Developer"</strong>,</code></span><span className="about-code-line"><small>03</small><code>&nbsp;&nbsp;focus: <strong>"Backend + AI"</strong>,</code></span><span className="about-code-line"><small>04</small><code>&nbsp;&nbsp;work: [<strong>"VitMeet"</strong>, <strong>"AsllMarket"</strong>],</code></span><span className="about-code-line"><small>05</small><code>&nbsp;&nbsp;approach: <strong>"build → ship → improve"</strong></code></span><span className="about-code-line"><small>06</small><code>&#125;;</code></span></div><div className="about-code-foot"><span><i/> {homeUi.available[lang]}</span><span>FA · EN · FR · AR</span></div></div><div className="v2-about-copy"><div className="v2-section-label"><span aria-hidden="true">{k("about")}</span><span>{t.about.label}</span></div><h2>{t.about.titleA} <em>{t.about.titleB}</em></h2><p>{t.about.p1}</p><p>{t.about.p2}</p><dl className="v2-about-facts">{aboutFacts[lang].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><div className="v2-about-links"><a href="#projects" className="v2-inline-link">{t.about.projectsLink} <ArrowUpLeft size={18}/></a><a href={site.github} target="_blank" rel="noopener noreferrer" className="v2-inline-link">{t.about.githubLink} <Github size={18}/></a></div></div></div></section></Suspense>}
    <Suspense><Testimonials lang={lang} kicker={k("testimonials")}/></Suspense>
    <Suspense><section className="v2-faq v2-wrap" id="faq"><div className="v2-section-label"><span aria-hidden="true">{k("faq")}</span><span>{t.faq.label}</span></div><div className="v2-faq-grid"><div><h2>{t.faq.titleA} <em>{t.faq.titleB}</em></h2><p>{t.faq.body}</p></div><div className="v2-faq-list">{t.faq.items.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></div></section></Suspense>
    <Suspense><ProjectBrief t={t.brief} lang={lang} kicker={k("brief")}/></Suspense>
    <Suspense>{accountHref && <p className="brief-account-line"><Link prefetch={false} href={accountHref}>{t.order.trackLine} <ArrowUpLeft size={15} aria-hidden="true"/></Link></p>}</Suspense>
    <Suspense><section className="v2-contact v2-contact-slim" id="contact" aria-label={t.nav.contact}><div className="v2-wrap"><div className="v2-contact-info"><a href={`mailto:${site.email}`}>{site.email} <ArrowUpLeft size={17}/></a><a href={`tel:${site.phoneIntl}`} dir="ltr">{lang === "fa" ? site.phone : site.phoneIntl}</a><a href={site.whatsapp} target="_blank" rel="noopener noreferrer">WHATSAPP <MessageCircle size={16}/></a>{site.telegram && <a href={site.telegram} target="_blank" rel="noopener noreferrer">TELEGRAM <Send size={16}/></a>}<a href={site.github} target="_blank" rel="noopener noreferrer">GITHUB <ExternalLink size={16}/></a>{lang === "fa" && <a href={site.karlancer} target="_blank" rel="noopener noreferrer">KARLANCER <ExternalLink size={16}/></a>}</div></div></section></Suspense>
    <MobileCtaBar label={n.start} href={orderHref} whatsapp={site.whatsapp}/>
    <Suspense><footer className="v2-footer"><div className="v2-wrap"><Link href={localePath(lang, "/")} className="v2-logo"><span className="v2-logo-mark" aria-hidden="true">&lt;/&gt;</span><span className="v2-logo-text" aria-hidden="true">limestack<b>.dev</b></span><span className="sr-only">{t.common.homeAria}</span></Link><span>© {new Date().getFullYear()} {t.footer.rights}</span><Link prefetch={false} href={legal("/privacy/")}>{t.footer.privacy}</Link><Link prefetch={false} href={legal("/terms/")}>{t.footer.terms}</Link><a href="#top">{t.footer.top}</a></div></footer></Suspense>
    <OrderFab label={n.start} href={orderHref}/>
    <HashLanding/>
  </main>;
}
