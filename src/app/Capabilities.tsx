"use client";

import { useState } from "react";
import { ArrowUpLeft, Blocks, Bot, Gauge, Layers3, ServerCog } from "lucide-react";
import type { Dictionary } from "@/i18n";
import "./capabilities.css";
import "./capabilities-visual.css";

const base = [
  { n: "01", icon: Layers3, eyebrow: "FRONTEND & UI", stack: ["React", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS"] },
  { n: "02", icon: Blocks, eyebrow: "BACKEND & API", stack: ["ASP.NET Core", "Python", "FastAPI", "Flask", "Go", "Node.js"] },
  { n: "03", icon: Bot, eyebrow: "AI INTEGRATION", stack: ["LLM", "vLLM", "RAG", "Embeddings", "AI APIs"] },
  { n: "04", icon: ServerCog, eyebrow: "DATA & OPERATIONS", stack: ["PostgreSQL", "SQL Server", "Redis", "Docker", "Linux / VPS"] },
  { n: "05", icon: Gauge, eyebrow: "GROWTH & TECHNICAL SEO", stack: ["Technical SEO", "Accessibility", "Performance", "Search Console", "Analytics"] },
];

function CapabilityVisual({ n, v }: { n: string; v: Dictionary["capabilities"]["visual"] }) {
  if (n === "01") return <div className="cap-visual cap-visual-ui" aria-hidden="true"><div className="cap-browser"><span className="cap-dots">● ● ●</span><div className="cap-browser-body"><i/><div><b/><b/><small/></div></div></div><span className="cap-visual-note">RESPONSIVE / READY</span></div>;
  if (n === "02") return <div className="cap-visual cap-visual-api" aria-hidden="true"><div className="cap-flow"><span>{v.user}</span><i>↔</i><strong>API</strong><i>↔</i><span>{v.data}</span></div><div className="cap-api-line"><span>POST /request</span><b>200 OK</b></div></div>;
  if (n === "03") return <div className="cap-visual cap-visual-ai" aria-hidden="true"><div className="cap-chat-question">{v.question}</div><div className="cap-chat-answer"><span>✳</span><i/><i/><i/></div><small>DATA → CONTEXT → ANSWER</small></div>;
  if (n === "04") return <div className="cap-visual cap-visual-ops" aria-hidden="true"><div className="cap-ops-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="cap-ops-status"><span>● LIVE</span><span>DB / CACHE / DEPLOY</span></div></div>;
  return <div className="cap-visual cap-visual-seo" aria-hidden="true"><div className="cap-search-result"><span>{v.searchLabel}</span><strong>{v.searchTitle}</strong><i/><i/></div><div className="cap-score">{v.score}<span>PERFORMANCE</span></div></div>;
}

export default function Capabilities({ t, tech }: { t: Dictionary["capabilities"]; tech: Record<string, string> }) {
  const capabilities = base.map((b, i) => ({ ...b, ...t.items[i] }));
  const [openTech, setOpenTech] = useState<string | null>(null);
  return <section className="capabilities" id="capabilities" aria-labelledby="capabilities-title">
    <div className="v2-wrap">
      <div className="v2-section-label"><span aria-hidden="true">05 / WHAT I CAN DO</span><span>{t.label}</span></div>
      <div className="capabilities-heading"><div><span className="capabilities-kicker">{t.kicker}</span><h2 id="capabilities-title">{t.titleA} <em>{t.titleB}</em></h2></div><p>{t.body}</p></div>
      <div className="capabilities-grid">{capabilities.map(({ n, icon: Icon, eyebrow, title, detail, stack }) => <article className={`capability-card capability-card-${n}`} key={n}><div className="capability-card-top"><span>{n} / {eyebrow}</span><Icon size={22} strokeWidth={1.6}/></div><CapabilityVisual n={n} v={t.visual}/><h3>{title}</h3><p>{detail}</p><div className="capability-tags">{stack.map(item => <button type="button" key={item} aria-expanded={openTech === item} onClick={() => setOpenTech(current => current === item ? null : item)}>{item}</button>)}</div>{openTech && stack.includes(openTech) && <div className="capability-tech-info" role="status"><strong>{openTech}</strong><span>{tech[openTech]}</span></div>}</article>)}</div>
      <a className="capabilities-cta" href="#project-brief">{t.cta} <ArrowUpLeft size={17}/></a>
    </div>
  </section>;
}
