import { ArrowUpLeft, Briefcase, Download, FileText, GraduationCap, Languages, MapPin } from "lucide-react";
import { pick } from "@/lib/skills";
import { resume, resumePdf } from "@/lib/resume";
import { site } from "@/lib/site";
import "./resume.css";

export default function ResumeSection() {
  return <section className="resume" id="resume" aria-labelledby="resume-title">
    <div className="v2-wrap">
      <div className="v2-section-label"><span>✳ / RESUME</span><span>— رزومه</span></div>
      <div className="resume-grid">
        <aside className="resume-card">
          <div className="resume-card-top"><FileText size={20} aria-hidden="true"/><span>CV · 2026</span></div>
          <h2 id="resume-title">{site.name}</h2>
          <p className="resume-headline">{pick(resume.headline)}</p>
          <p className="resume-meta"><MapPin size={15} aria-hidden="true"/> {pick(resume.availability)}</p>
          <a className="resume-download" href={resumePdf} download target="_blank" rel="noopener"><Download size={18} aria-hidden="true"/> دانلود رزومهٔ کامل (PDF، انگلیسی)</a>
          <div className="resume-block"><h3><Languages size={16} aria-hidden="true"/> زبان‌ها</h3><ul>{resume.languages.map(l => <li key={l.name.en}><span>{pick(l.name)}</span><b>{pick(l.level)}</b></li>)}</ul></div>
          <div className="resume-block"><h3><GraduationCap size={16} aria-hidden="true"/> تحصیلات</h3><p>{pick(resume.education)}</p></div>
        </aside>
        <div className="resume-main">
          <p className="resume-summary">{pick(resume.summary)}</p>
          <h3 className="resume-heading"><Briefcase size={17} aria-hidden="true"/> سابقهٔ کاری</h3>
          <ol className="resume-timeline">{resume.experience.map(e => <li key={e.org}>
            <div className="resume-job-head"><div><strong>{pick(e.role)}</strong><span>{e.org} · {pick(e.place)}</span></div><time>{pick(e.period)}</time></div>
            <ul>{e.points.map(p => <li key={p.en}>{pick(p)}</li>)}</ul>
          </li>)}</ol>
          <h3 className="resume-heading">پروژه‌های منتخب</h3>
          <div className="resume-projects">{resume.projects.map(p => <article key={p.name}><strong>{p.name}</strong><small>{p.stack}</small><p>{pick(p.body)}</p></article>)}</div>
          <a className="v2-inline-link resume-skills-link" href="#capabilities">همهٔ مهارت‌ها با توضیح ساده <ArrowUpLeft size={17}/></a>
        </div>
      </div>
    </div>
  </section>;
}
