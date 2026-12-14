import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { projects } from "@/lib/projects";
import "./work/work.css";

export default function RealProjects() {
  return <section className="real-projects" id="projects" aria-labelledby="projects-title"><div className="v2-wrap">
    <div className="v2-section-label"><span>✳ / SHIPPED WORK</span><span>— نمونه‌کارهای واقعی</span></div>
    <div className="real-projects-head"><h2 id="projects-title">محصول‌هایی که <em>واقعاً کار می‌کنند.</em></h2><p>این‌ها دمو نیستند؛ سیستم‌هایی‌اند که ساخته‌ام و هنوز در محیط واقعی اجرا و نگهداری می‌کنم.</p></div>
    <div className="real-projects-grid">{projects.map((p, i) => <Link key={p.slug} href={`/work/${p.slug}/`} className="real-project-card">
      <div className="real-project-top" dir="ltr"><span>0{i + 1} / CASE STUDY</span><span className="real-project-live"><i/> LIVE</span></div>
      <h3 dir="ltr">{p.name}</h3>
      <p>{p.summary}</p>
      <ul dir="ltr">{p.stack.slice(0, 5).map(t => <li key={t}>{t}</li>)}</ul>
      <span className="real-project-more">دیدن جزئیات پروژه <ArrowUpLeft size={17}/></span>
    </Link>)}</div>
  </div></section>;
}
