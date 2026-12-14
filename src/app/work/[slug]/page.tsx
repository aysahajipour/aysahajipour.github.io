import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpLeft, ExternalLink } from "lucide-react";
import { site } from "@/lib/site";
import { getProject, projects } from "@/lib/projects";
import "../../home-v2.css";
import "../../brand-theme.css";
import "../work.css";

export const dynamicParams = false;
export function generateStaticParams() { return projects.map(p => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const title = `نمونه‌کار ${project.name}`;
  const path = `/work/${project.slug}/`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: path },
    openGraph: { type: "article", url: path, title, description: project.summary, images: [{ url: project.image?.src || "/opengraph-image.png" }] },
    twitter: { card: "summary_large_image", title, description: project.summary, images: [project.image?.src || "/opengraph-image.png"] },
  };
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const others = projects.filter(p => p.slug !== project.slug);
  const jsonLd = { "@context": "https://schema.org", "@graph": [
    { "@type": "CreativeWork", "@id": `${site.url}/work/${project.slug}/#work`, name: project.name, description: project.summary, url: `${site.url}/work/${project.slug}/`, inLanguage: "fa-IR", creator: { "@id": `${site.url}/#person` }, keywords: project.stack.join(", "), ...(project.links ? { sameAs: project.links.map(l => l.url) } : project.url ? { sameAs: project.url } : {}) },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: site.name, item: `${site.url}/` },
      { "@type": "ListItem", position: 2, name: "نمونه‌کارها", item: `${site.url}/#projects` },
      { "@type": "ListItem", position: 3, name: project.name, item: `${site.url}/work/${project.slug}/` },
    ] },
  ] };
  return <div className="studio-home work-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <header className="work-top"><div className="v2-wrap work-top-inner">
      <Link href="/" className="v2-logo" aria-label="صفحه اصلی آیسا حاجی‌پور"><span className="v2-logo-mark">A<span>✳</span></span><span>AISA<br/>HAJIPOUR</span></Link>
      <nav aria-label="مسیر صفحه" className="work-crumbs"><Link href="/">خانه</Link><span>/</span><Link href="/#projects">نمونه‌کارها</Link><span>/</span><span aria-current="page">{project.name}</span></nav>
    </div></header>
    <main>
      <section className="work-hero"><div className="v2-wrap">
        <p className="work-kicker" dir="ltr"><span/> CASE STUDY / {project.status.includes("Production") ? "IN PRODUCTION" : "PROJECT"}</p>
        <h1 dir="ltr">{project.name}</h1>
        <p className="work-summary">{project.summary}</p>
        <dl className="work-meta">
          <div><dt>نقش من</dt><dd>{project.role}</dd></div>
          <div><dt>وضعیت</dt><dd>{project.status}</dd></div>
          {project.links
            ? <div><dt>سایت‌ها</dt><dd className="work-links">{project.links.map(l => <span key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" dir="ltr">{l.label} <ExternalLink size={14} aria-hidden="true"/></a><small>{l.note}</small></span>)}</dd></div>
            : project.url && <div><dt>لینک</dt><dd><a href={project.url} target="_blank" rel="noopener noreferrer" dir="ltr">{project.urlLabel} <ExternalLink size={14} aria-hidden="true"/></a></dd></div>}
        </dl>
      </div></section>

      <section className="work-visual-wrap"><div className="v2-wrap">
        <figure className="work-browser">
          <div className="work-browser-bar" dir="ltr"><span><i/><i/><i/></span><small>{project.urlLabel || project.name.toLowerCase()}</small></div>
          {project.image
            ? <img src={project.image.src} alt={project.image.alt} width={1600} height={1000} loading="eager" decoding="async"/>
            : <div className="work-arch" aria-label={`معماری ${project.name}`}>
                {project.architecture.map((node, i) => <div key={node} className="work-arch-node"><b dir="ltr">0{i + 1}</b><span>{node}</span></div>)}
              </div>}
          <figcaption>{project.image ? project.image.alt : "نمای کلی اجزای سیستم"}</figcaption>
        </figure>
      </div></section>

      <section className="work-body"><div className="v2-wrap work-grid">
        <div><div className="v2-section-label"><span>01 / THE PROBLEM</span><span>— مسئله</span></div><p className="work-problem">{project.problem}</p></div>
        <div><div className="v2-section-label"><span>02 / WHAT I BUILT</span><span>— کاری که انجام دادم</span></div>
          <ul className="work-list">{project.built.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
        <div><div className="v2-section-label"><span>03 / STACK</span><span>— فناوری‌ها</span></div>
          <ul className="work-stack" dir="ltr">{project.stack.map(t => <li key={t}>{t}</li>)}</ul>
        </div>
        {project.seo && <div className="work-seo"><div className="v2-section-label"><span>04 / SEARCH & GROWTH</span><span>— سئو و دیده‌شدن در گوگل</span></div>
          <ul className="work-list">{project.seo.map(item => <li key={item}>{item}</li>)}</ul>
        </div>}
      </div></section>

      <section className="work-cta"><div className="v2-wrap">
        <h2>پروژه‌ای شبیه این داری؟ <em>بیا درباره‌اش صحبت کنیم.</em></h2>
        <div className="work-cta-actions">
          <Link href="/#project-brief" className="v2-primary">شروع همکاری <ArrowUpLeft size={18}/></Link>
          {others.map(o => <Link key={o.slug} href={`/work/${o.slug}/`} className="v2-ghost">نمونه‌کار بعدی: {o.name}</Link>)}
        </div>
      </div></section>
    </main>
  </div>;
}
