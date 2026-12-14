import { ArrowUpLeft, Briefcase, FileText, Github, Languages, MapPin } from "lucide-react";
import { pick, type Locale } from "@/lib/skills";
import { resume, resumeUi as ui } from "@/lib/resume";

import { pad2 } from "@/lib/sections";
import "./resume.css";

export default function ResumeSection({ lang, kicker }: { lang: Locale; kicker: string }) {
  return <section className="resume" id="resume" aria-labelledby="resume-title">
    <div className="v2-wrap">
      <div className="v2-section-label"><span aria-hidden="true">{kicker}</span><span>{pick(ui.label, lang)}</span></div>
      <div className="resume-grid">
        <aside className="resume-card">
          <div className="resume-card-top"><FileText size={20} aria-hidden="true"/><span>{lang === "fa" ? "رزومه · ۲۰۲۶" : lang === "ar" ? "السيرة الذاتية · ٢٠٢٦" : "CV · 2026"}</span></div>
          <h2 id="resume-title">{pick(ui.name, lang)}</h2>
          <p className="resume-headline">{pick(resume.headline, lang)}</p>
          <p className="resume-meta"><MapPin size={15} aria-hidden="true"/> {pick(resume.availability, lang)}</p>
          <div className="resume-block"><h3><Languages size={16} aria-hidden="true"/> {pick(ui.languages, lang)}</h3><ul>{resume.languages.map(l => <li key={l.name.en}><span>{pick(l.name, lang)}</span><b>{pick(l.level, lang)}</b></li>)}</ul></div>
        </aside>
        <div className="resume-main">
          <p className="resume-summary">{pick(resume.summary, lang)}</p>
          <h3 className="resume-heading"><Briefcase size={17} aria-hidden="true"/> {pick(ui.experience, lang)}</h3>
          <ol className="resume-timeline">{resume.experience.map(e => <li key={e.org}>
            <div className="resume-job-head"><div><strong>{pick(e.role, lang)}</strong><span>{e.org} · {pick(e.place, lang)}</span></div><time>{pick(e.period, lang)}</time></div>
            <ul>{e.points.map(p => <li key={p.en}>{pick(p, lang)}</li>)}</ul>
          </li>)}</ol>
          <h3 className="resume-heading">{pick(ui.projects, lang)}</h3>
          <div className="resume-projects">{resume.projects.map((p, i) => <article key={p.name}><span className="resume-project-n" aria-hidden="true">{pad2(i + 1, lang)}</span><strong>{p.name}</strong><small>{p.stack}</small><p>{pick(p.body, lang)}</p>{"url" in p && p.url && <a className="resume-project-link" href={p.url} target="_blank" rel="noopener noreferrer">{pick(ui.code, lang)} <Github size={15} aria-hidden="true"/></a>}</article>)}</div>
          <a className="v2-inline-link resume-skills-link" href="#capabilities">{pick(ui.skillsLink, lang)} <ArrowUpLeft size={17}/></a>
        </div>
      </div>
    </div>
  </section>;
}
