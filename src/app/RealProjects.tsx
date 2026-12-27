import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { projects } from "@/lib/projects";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { homeUi, pad2 } from "@/lib/sections";
import ToonArt from "./ToonArt";
import "./work.css";

/** A real screenshot where there is one; otherwise the parts of the system, one after another. */
function ProjectPicture({ slug, host, parts }: { slug: string; host?: string; parts: string[] }) {
  return <div className="rp-pic" aria-hidden="true">
    <div className="rp-window">
      <div className="rp-bar" dir="ltr"><i/><i/><i/><span>{host}</span></div>
      {slug === "asllmarket"
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src="/work/asllmarket-1000.webp" alt="" width={1000} height={625} loading="lazy" decoding="async"/>
        : <ol>{parts.map(part => <li key={part}>{part}</li>)}</ol>}
    </div>
    {slug === "vitmeet" && <div className="rp-toon"><ToonArt name="robot" sizes="(max-width:760px) 50vw, 340px"/></div>}
  </div>;
}

/** Phones show the first sentence only (see phone.css), so the card never ends in the middle of a word. */
function Summary({ text }: { text: string }) {
  const end = text.search(/[.؛;] /);
  return end < 0 ? <p>{text}</p> : <p>{text.slice(0, end)}<span className="rp-first-stop">.</span><span className="rp-rest">{text.slice(end)}</span></p>;
}

export default function RealProjects({ lang, kicker, after }: { lang: Locale; kicker: string; after?: ReactNode }) {
  const t = getDictionary(lang);
  return <section className="real-projects" id="projects" aria-labelledby="projects-title"><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">{kicker}</span><span>{t.projectsSection.label}</span></div>
    <div className="real-projects-head"><h2 id="projects-title">{t.projectsSection.titleA} <em>{t.projectsSection.titleB}</em></h2><p>{t.projectsSection.body}</p></div>
    <div className="real-projects-grid">{projects.map((p, i) => <Link key={p.slug} href={localePath(lang, `/work/${p.slug}/`)} className="real-project-card">
      <ProjectPicture slug={p.slug} host={p.urlLabel} parts={t.projects[p.slug]?.architecture ?? p.architecture}/>
      <div className="real-project-top"><span aria-hidden="true">{pad2(i + 1, lang)} / {homeUi.caseStudy[lang]}</span><span className="real-project-live"><i/> {homeUi.live[lang]}</span></div>
      <h3 dir="ltr">{p.name}</h3>
      <Summary text={t.projects[p.slug]?.summary ?? p.summary}/>
      <ul dir="ltr">{p.stack.slice(0, 5).map(t => <li key={t}>{t}</li>)}</ul>
      <span className="real-project-more">{t.projectsSection.more} <ArrowUpLeft size={17}/></span>
    </Link>)}</div>
    {after}
  </div></section>;
}
