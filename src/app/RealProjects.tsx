import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { projects } from "@/lib/projects";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { homeUi, pad2 } from "@/lib/sections";
import { woodzy } from "@/lib/woodzy";
import Pic from "./Pic";
import ToonArt from "./ToonArt";
import "./work.css";

const shots: Record<string, { src: string; width: number; height: number }> = {
  asllmarket: { src: "/work/asllmarket-1000.webp", width: 1000, height: 625 },
  woodzyhome: { src: "/work/woodzyhome-shop.webp", width: 1100, height: 688 },
};

/** The furniture shop on a phone, at its colour studio: the same table goes through three finishes, as visitors can do there. */
function ShopPhone() {
  return <div className="rp-phone">
    <Pic src="/work/woodzyhome-phone.webp" alt="" width={360} height={738} loading="lazy" decoding="async"/>
    {["oak", "olive"].map(finish => <Pic key={finish} src={`/work/woodzyhome-phone-${finish}.webp`} alt="" width={360} height={526} loading="lazy" decoding="async"/>)}
  </div>;
}

/** A picture of the site where there is one; otherwise the parts of the system, one after another. */
function ProjectPicture({ slug, host, parts }: { slug: string; host?: string; parts?: string[] }) {
  return <div className="rp-pic" aria-hidden="true">
    <div className="rp-window">
      <div className="rp-bar" dir="ltr"><i/><i/><i/><span>{host}</span></div>
      {shots[slug]
        ? <Pic {...shots[slug]} alt="" loading="lazy" decoding="async"/>
        : <ol>{parts?.map(part => <li key={part}>{part}</li>)}</ol>}
    </div>
    {slug === "vitmeet" && <div className="rp-toon"><ToonArt name="robot" sizes="(max-width:760px) 50vw, 340px"/></div>}
    {slug === "woodzyhome" && <ShopPhone/>}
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
    <div className="real-projects-grid">{projects.map((p, i) => <Link key={p.slug} prefetch={false} href={localePath(lang, `/work/${p.slug}/`)} className="real-project-card">
      <ProjectPicture slug={p.slug} host={p.urlLabel} parts={t.projects[p.slug]?.architecture ?? p.architecture}/>
      <div className="real-project-top"><span aria-hidden="true">{pad2(i + 1, lang)} / {homeUi.caseStudy[lang]}</span><span className="real-project-live"><i/> {homeUi.live[lang]}</span></div>
      <h3 dir="ltr">{p.name}</h3>
      <Summary text={t.projects[p.slug]?.summary ?? p.summary}/>
      <ul dir="ltr">{p.stack.slice(0, 5).map(t => <li key={t}>{t}</li>)}</ul>
      <span className="real-project-more">{t.projectsSection.more} <ArrowUpLeft size={17}/></span>
    </Link>)}
      {/* Her own shop: no case study, the card opens the shop itself. "noopener" only, so the shop sees where visitors come from. */}
      <a href={woodzy.url} target="_blank" rel="noopener" className="real-project-card">
        <ProjectPicture slug="woodzyhome" host={woodzy.host}/>
        <div className="real-project-top"><span aria-hidden="true">{pad2(projects.length + 1, lang)} / {woodzy.note[lang]}</span><span className="real-project-live"><i/> {homeUi.live[lang]}</span></div>
        <h3 dir="ltr">{woodzy.name}</h3>
        <Summary text={woodzy.card[lang].text}/>
        <ul>{woodzy.card[lang].offers.map(o => <li key={o}>{o}</li>)}</ul>
        <span className="real-project-more">{woodzy.card[lang].cta} <ArrowUpLeft size={17}/></span>
      </a>
    </div>
    {after}
  </div></section>;
}
