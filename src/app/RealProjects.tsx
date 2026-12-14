import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { projects } from "@/lib/projects";
import { getDictionary, localePath, type Locale } from "@/i18n";
import "./work.css";

export default function RealProjects({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  return <section className="real-projects" id="projects" aria-labelledby="projects-title"><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">01 / SHIPPED WORK</span><span>{t.projectsSection.label}</span></div>
    <div className="real-projects-head"><h2 id="projects-title">{t.projectsSection.titleA} <em>{t.projectsSection.titleB}</em></h2><p>{t.projectsSection.body}</p></div>
    <div className="real-projects-grid">{projects.map((p, i) => <Link key={p.slug} href={localePath(lang, `/work/${p.slug}/`)} className="real-project-card">
      <div className="real-project-top" dir="ltr"><span aria-hidden="true">0{i + 1} / CASE STUDY</span><span className="real-project-live"><i/> LIVE</span></div>
      <h3 dir="ltr">{p.name}</h3>
      <p>{t.projects[p.slug]?.summary ?? p.summary}</p>
      <ul dir="ltr">{p.stack.slice(0, 5).map(t => <li key={t}>{t}</li>)}</ul>
      <span className="real-project-more">{t.projectsSection.more} <ArrowUpLeft size={17}/></span>
    </Link>)}</div>
  </div></section>;
}
