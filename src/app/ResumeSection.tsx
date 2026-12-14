import { ArrowUpLeft, Briefcase, Download, FileText, GraduationCap, Languages, MapPin } from "lucide-react";
import { pick, type Locale } from "@/lib/skills";
import { resume, resumePdf, resumeUi as ui } from "@/lib/resume";
import { site } from "@/lib/site";
import "./resume.css";

export default function ResumeSection({ lang }: { lang: Locale }) {
  return <section className="resume" id="resume" aria-labelledby="resume-title">
    <div className="v2-wrap">
      <div className="v2-section-label"><span aria-hidden="true">✳ / RESUME</span><span>{pick(ui.label, lang)}</span></div>
      <div className="resume-grid">
        <aside className="resume-card">
          <div className="resume-card-top"><FileText size={20} aria-hidden="true"/><span>CV · 2026</span></div>
          <h2 id="resume-title">{lang === "fa" ? site.name : "Aisa Hajipour"}</h2>
          <p className="resume-headline">{pick(resume.headline, lang)}</p>
          <p className="resume-meta"><MapPin size={15} aria-hidden="true"/> {pick(resume.availability, lang)}</p>
          <a className="resume-download" href={resumePdf} download target="_blank" rel="noopener"><Download size={18} aria-hidden="true"/> {pick(ui.download, lang)}</a>
          <div className="resume-block"><h3><Languages size={16} aria-hidden="true"/> {pick(ui.languages, lang)}</h3><ul>{resume.languages.map(l => <li key={l.name.en}><span>{pick(l.name, lang)}</span><b>{pick(l.level, lang)}</b></li>)}</ul></div>
          <div className="resume-block"><h3><GraduationCap size={16} aria-hidden="true"/> {pick(ui.education, lang)}</h3><p>{pick(resume.education, lang)}</p></div>
        </aside>
        <div className="resume-main">
          <p className="resume-summary">{pick(resume.summary, lang)}</p>
          <h3 className="resume-heading"><Briefcase size={17} aria-hidden="true"/> {pick(ui.experience, lang)}</h3>
          <ol className="resume-timeline">{resume.experience.map(e => <li key={e.org}>
            <div className="resume-job-head"><div><strong>{pick(e.role, lang)}</strong><span>{e.org} · {pick(e.place, lang)}</span></div><time>{pick(e.period, lang)}</time></div>
            <ul>{e.points.map(p => <li key={p.en}>{pick(p, lang)}</li>)}</ul>
          </li>)}</ol>
          <h3 className="resume-heading">{pick(ui.projects, lang)}</h3>
          <div className="resume-projects">{resume.projects.map(p => <article key={p.name}><strong>{p.name}</strong><small>{p.stack}</small><p>{pick(p.body, lang)}</p></article>)}</div>
          <a className="v2-inline-link resume-skills-link" href="#capabilities">{pick(ui.skillsLink, lang)} <ArrowUpLeft size={17}/></a>
        </div>
      </div>
    </div>
  </section>;
}
