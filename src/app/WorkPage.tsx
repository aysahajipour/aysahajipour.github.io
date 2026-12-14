import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpLeft, ExternalLink } from "lucide-react";
import { site } from "@/lib/site";
import { getProject, projects, type Project } from "@/lib/projects";
import { getDictionary, languageAlternates, localeMeta, localePath, type Locale } from "@/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import "./home-v2.css";
import "./brand-theme.css";
import "./work.css";
import "./i18n-layout.css";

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
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("؛"), cut.lastIndexOf(": "), cut.lastIndexOf("، "));
  if (sentence > 90) return cut.slice(0, sentence + 1).trim();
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
  const image = project.image?.src || "/opengraph-image.png";
  const description = metaDescription(text.summary);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: { type: "article", locale: localeMeta[lang].og, url, title, description, images: [{ url: image }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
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
  const jsonLd = { "@context": "https://schema.org", "@graph": [
    { "@type": "CreativeWork", "@id": `${pageUrl}#work`, name: project.name, description: text.summary, url: pageUrl, inLanguage: localeMeta[lang].bcp47, creator: { "@id": `${site.url}/#person` }, author: { "@id": `${site.url}/#person` }, image: { "@type": "ImageObject", url: `${site.url}${project.image?.src || "/opengraph-image.png"}`, ...(project.image ? { width: 1600, height: 1000, caption: text.imageAlt } : { width: 1200, height: 630 }) }, about: project.stack.map(name => ({ "@type": "Thing", name })), keywords: project.stack.join(", "), ...(project.links ? { sameAs: project.links.map(l => l.url) } : project.url ? { sameAs: project.url } : {}) },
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
      <Link href={home} className="v2-logo" aria-label={t.common.homeAria}><span className="v2-logo-mark" aria-hidden="true">A<span>✳</span></span><span>AISA<br/>HAJIPOUR</span></Link>
      <nav aria-label={w.crumbsAria} className="work-crumbs"><Link href={home}>{w.home}</Link><span aria-hidden="true">/</span><Link href={`${home}#projects`}>{t.nav.projects}</Link><span aria-hidden="true">/</span><span aria-current="page">{project.name}</span></nav>
      <LanguageSwitcher lang={lang} path={`/work/${project.slug}/`} label={t.common.chooseLanguage}/>
    </div></header>
    <main id="main-content">
      <section className="work-hero"><div className="v2-wrap">
        <p className="work-kicker" dir="ltr" aria-hidden="true"><span/> CASE STUDY / {project.status.includes("Production") ? "IN PRODUCTION" : "PROJECT"}</p>
        <h1 dir="ltr">{project.name}</h1>
        <p className="work-summary">{text.summary}</p>
        <dl className="work-meta">
          <div><dt>{w.role}</dt><dd>{text.role}</dd></div>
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
            ? <img src={project.image.src} alt={text.imageAlt} width={1600} height={1000} loading="eager" decoding="async"/>
            : <div className="work-arch" role="img" aria-label={`${w.archAria} ${project.name}`}>
                {text.architecture.map((node, i) => <div key={node} className="work-arch-node"><b dir="ltr">0{i + 1}</b><span>{node}</span></div>)}
              </div>}
          <figcaption>{project.image ? text.imageAlt : w.archCaption}</figcaption>
        </figure>
      </div></section>

      <section className="work-body"><div className="v2-wrap work-grid">
        <div><div className="v2-section-label"><span aria-hidden="true">01 / THE PROBLEM</span><span>{w.problem}</span></div><p className="work-problem">{text.problem}</p></div>
        <div><div className="v2-section-label"><span aria-hidden="true">02 / WHAT I BUILT</span><span>{w.built}</span></div>
          <ul className="work-list">{text.built.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
        <div><div className="v2-section-label"><span aria-hidden="true">03 / STACK</span><span>{w.stack}</span></div>
          <ul className="work-stack" dir="ltr">{project.stack.map(s => <li key={s}>{s}</li>)}</ul>
        </div>
        {text.seo && <div className="work-seo"><div className="v2-section-label"><span aria-hidden="true">04 / SEARCH & GROWTH</span><span>{w.seo}</span></div>
          <ul className="work-list">{text.seo.map(item => <li key={item}>{item}</li>)}</ul>
        </div>}
      </div></section>

      <section className="work-cta"><div className="v2-wrap">
        <h2>{w.ctaA} <em>{w.ctaB}</em></h2>
        <div className="work-cta-actions">
          <Link href={`${home}#project-brief`} className="v2-primary">{w.start} <ArrowUpLeft size={18}/></Link>
          {others.map(o => <Link key={o.slug} href={localePath(lang, `/work/${o.slug}/`)} className="v2-ghost">{w.next} {o.name}</Link>)}
        </div>
      </div></section>
    </main>
  </div>;
}
