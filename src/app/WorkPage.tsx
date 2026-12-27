import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpLeft, ExternalLink } from "lucide-react";
import { site } from "@/lib/site";
import { getProject, projects, type Project } from "@/lib/projects";
import { getDictionary, languageAlternates, localeMeta, localePath, type Locale } from "@/i18n";
import Pic from "./Pic";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import { resume } from "@/lib/resume";
import { pick } from "@/lib/skills";
import { pad2 } from "@/lib/sections";
import { workDecisions, workUi } from "@/lib/workExtras";
import "./home-v2.css";
import "./brand-theme.css";
import "./work.css";
import "./i18n-layout.css";
import "./code-theme.css";

export const workStaticParams = () => projects.map(p => ({ slug: p.slug }));

/** The project's text in one language, falling back to the Persian source in projects.ts. */
function localized(project: Project, lang: Locale) {
  const text = getDictionary(lang).projects[project.slug];
  return {
    role: text?.role ?? project.role,
    summary: text?.summary ?? project.summary,
    problem: text?.problem ?? project.problem,
    built: text?.built ?? project.built,
    architecture: text?.architecture ?? project.architecture,
    status: text?.status ?? project.status,
    imageAlt: text?.imageAlt ?? project.image?.alt ?? project.name,
    linkNotes: text?.linkNotes ?? project.links?.map(l => l.note) ?? [],
    seo: text?.seo ?? project.seo,
  };
}

/** Search engines show about 155 characters; cut a long summary at a sentence or word boundary. */
function metaDescription(text: string, max = 158) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  // Only end on a full stop or a semicolon; a description ending in ":" or "،" reads as cut off.
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("؛"));
  if (sentence > 90) return cut.slice(0, sentence + 1).trim().replace(/؛$/, ".");
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export function workMetadata(lang: Locale, slug: string): Metadata {
  const project = getProject(slug);
  if (!project) return {};
  const t = getDictionary(lang);
  const text = localized(project, lang);
  const title = `${t.workPage.titlePrefix} ${project.name}`;
  const path = `/work/${project.slug}/`;
  const url = localePath(lang, path);
  const image = project.ogImage || project.image?.src || "/opengraph-image.png";
  const ogImage = { url: image, width: 1200, height: 630, alt: title };
  const description = metaDescription(text.summary);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: { type: "article", locale: localeMeta[lang].og, url, title, description, images: [ogImage] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

export default function WorkPage({ lang, slug }: { lang: Locale; slug: string }) {
  const project = getProject(slug);
  if (!project) notFound();
  const t = getDictionary(lang);
  const w = t.workPage;
  const text = localized(project, lang);
  const home = localePath(lang, "/");
  const pageUrl = `${site.url}${localePath(lang, `/work/${project.slug}/`)}`;
  const others = projects.filter(p => p.slug !== project.slug);
  const x = workUi[lang];
  const job = project.org ? resume.experience.find(e => e.org === project.org) : undefined;
  const decisions = workDecisions[project.slug]?.[lang] ?? [];
  const outcomes = project.outcomes ?? [];
  type Part = "problem" | "built" | "decisions" | "stack" | "seo" | "outcomes";
  const sections: Part[] = ["problem", "built", ...(decisions.length ? ["decisions" as const] : []), "stack", ...(text.seo ? ["seo" as const] : []), ...(outcomes.length ? ["outcomes" as const] : [])];
  const eyebrow = (key: Part) => `${pad2(sections.indexOf(key) + 1, lang)} / ${x[key]}`;
  const jsonLd = { "@context": "https://schema.org", "@graph": [
    { "@type": "CreativeWork", "@id": `${pageUrl}#work`, name: project.name, description: text.summary, url: pageUrl, inLanguage: localeMeta[lang].bcp47, creator: { "@id": `${site.url}/#person` }, author: { "@id": `${site.url}/#person` }, image: { "@type": "ImageObject", url: `${site.url}${project.image?.src || project.ogImage || "/opengraph-image.png"}`, ...(project.image ? { width: 1600, height: 1000, caption: text.imageAlt } : { width: 1200, height: 630 }) }, about: project.stack.map(name => ({ "@type": "Thing", name })), keywords: project.stack.join(", "), ...(project.links ? { sameAs: project.links.map(l => l.url) } : project.url ? { sameAs: project.url } : {}) },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: t.meta.name, item: `${site.url}${home}` },
      { "@type": "ListItem", position: 2, name: t.nav.projects, item: `${site.url}${home}#projects` },
      { "@type": "ListItem", position: 3, name: project.name, item: pageUrl },
    ] },
  ] };
  return <div className="studio-home work-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <a className="skip-link" href="#main-content">{t.common.skip}</a>
    <header className="work-top"><div className="v2-wrap work-top-inner">
      <Link prefetch={false} href={home} className="v2-logo"><span className="v2-logo-mark" aria-hidden="true">&lt;/&gt;</span><span className="v2-logo-text" aria-hidden="true">limestack<b>.dev</b></span><span className="sr-only">{t.common.homeAria}</span></Link>
      <nav aria-label={w.crumbsAria} className="work-crumbs"><Link prefetch={false} href={home}>{w.home}</Link><span aria-hidden="true">/</span><Link prefetch={false} href={`${home}#projects`}>{t.nav.projects}</Link><span aria-hidden="true">/</span><span aria-current="page">{project.name}</span></nav>
      <ThemeToggle lang={lang}/><LanguageSwitcher lang={lang} path={`/work/${project.slug}/`} label={t.common.chooseLanguage}/>
    </div></header>
    <main id="main-content">
      <section className="work-hero"><div className="v2-wrap">
        <p className="work-kicker" aria-hidden="true"><span/> {x.kicker}{project.status.includes("Production") ? ` / ${x.live}` : ""}</p>
        <h1 dir="ltr">{project.name}</h1>
        <p className="work-summary">{text.summary}</p>
        <dl className="work-meta">
          <div><dt>{w.role}</dt><dd>{text.role}</dd></div>
          {job && <div><dt>{x.timeline}</dt><dd>{pick(job.period, lang)} <span className="work-meta-org">· {project.org}</span></dd></div>}
          <div><dt>{w.status}</dt><dd>{text.status}</dd></div>
          {project.links
            ? <div><dt>{w.sites}</dt><dd className="work-links">{project.links.map((l, i) => <span key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" dir="ltr">{l.label} <ExternalLink size={14} aria-hidden="true"/></a><small>{text.linkNotes[i] ?? l.note}</small></span>)}</dd></div>
            : project.url && <div><dt>{w.link}</dt><dd><a href={project.url} target="_blank" rel="noopener noreferrer" dir="ltr">{project.urlLabel} <ExternalLink size={14} aria-hidden="true"/></a></dd></div>}
        </dl>
      </div></section>

      <section className="work-visual-wrap"><div className="v2-wrap">
        <figure className="work-browser">
          <div className="work-browser-bar" dir="ltr"><span><i/><i/><i/></span><small>{project.urlLabel || project.name.toLowerCase()}</small></div>
          {project.image
            ? <Pic src={project.image.src} alt={text.imageAlt} width={1600} height={1000} loading="eager" decoding="async"/>
            : <div className="work-arch" role="img" aria-label={`${w.archAria} ${project.name}`}>
                {text.architecture.map((node, i) => <div key={node} className="work-arch-node"><b>{pad2(i + 1, lang)}</b><span>{node}</span></div>)}
              </div>}
          <figcaption>{project.image ? text.imageAlt : w.archCaption}</figcaption>
        </figure>
      </div></section>

      <aside className="work-mid-cta" aria-labelledby="work-mid-title"><div className="v2-wrap work-mid-cta-inner">
        <p><strong id="work-mid-title">{x.midA}</strong><span>{x.midB}</span></p>
        <Link prefetch={false} href={`${home}#project-brief`} className="v2-primary">{x.midCta} <ArrowUpLeft size={18} aria-hidden="true"/></Link>
      </div></aside>

      <section className="work-body"><div className="v2-wrap work-grid">
        <div><div className="v2-section-label"><span aria-hidden="true">{eyebrow("problem")}</span><span>{w.problem}</span></div><p className="work-problem">{text.problem}</p></div>
        <div><div className="v2-section-label"><span aria-hidden="true">{eyebrow("built")}</span><span>{w.built}</span></div>
          <ul className="work-list">{text.built.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
        {decisions.length > 0 && <div><div className="v2-section-label"><span aria-hidden="true">{eyebrow("decisions")}</span><span>{x.decisionsTitle}</span></div>
          <ol className="work-list work-decisions">{decisions.map(item => <li key={item}>{item}</li>)}</ol>
        </div>}
        <div><div className="v2-section-label"><span aria-hidden="true">{eyebrow("stack")}</span><span>{w.stack}</span></div>
          <ul className="work-stack" dir="ltr">{project.stack.map(s => <li key={s}>{s}</li>)}</ul>
        </div>
        {text.seo && <div className="work-seo"><div className="v2-section-label"><span aria-hidden="true">{eyebrow("seo")}</span><span>{w.seo}</span></div>
          <ul className="work-list">{text.seo.map(item => <li key={item}>{item}</li>)}</ul>
        </div>}
        {outcomes.length > 0 && <div className="work-outcomes"><div className="v2-section-label"><span aria-hidden="true">{eyebrow("outcomes")}</span><span>— {x.outcomes}</span></div>
          <dl className="work-outcome-list">{outcomes.map(o => <div key={o.value + o.label.en}><dt>{o.value}</dt><dd>{pick(o.label, lang)}</dd></div>)}</dl>
        </div>}
      </div></section>

      <section className="work-cta"><div className="v2-wrap">
        <h2>{w.ctaA} <em>{w.ctaB}</em></h2>
        <div className="work-cta-actions">
          <Link prefetch={false} href={`${home}#project-brief`} className="v2-primary">{w.start} <ArrowUpLeft size={18}/></Link>
          {others.map(o => <Link key={o.slug} prefetch={false} href={localePath(lang, `/work/${o.slug}/`)} className="v2-ghost">{w.next} {o.name}</Link>)}
        </div>
      </div></section>
    </main>
  </div>;
}
