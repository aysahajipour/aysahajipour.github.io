"use client";

import { useMemo, useState } from "react";
import { ArrowUpLeft, Blocks, Bot, Gauge, Layers3, Search, ServerCog, Sparkles, Workflow } from "lucide-react";
import type { Dictionary } from "@/i18n";
import { allSkills, num, pick, skillGroups, skillsUi as ui, type Locale, type Skill } from "@/lib/skills";
import "./capabilities.css";
import "./capabilities-visual.css";
import "./capabilities-atlas.css";

const icons = { "01": Layers3, "02": Blocks, "03": Bot, "04": ServerCog, "05": Gauge, "06": Workflow } as const;

function CapabilityVisual({ n, v, lang }: { n: string; v: Dictionary["capabilities"]["visual"]; lang: Locale }) {
  if (n === "01") return <div className="cap-visual cap-visual-ui" aria-hidden="true"><div className="cap-browser"><span className="cap-dots">● ● ●</span><div className="cap-browser-body"><i/><div><b/><b/><small/></div></div></div><span className="cap-visual-note">RESPONSIVE / READY</span></div>;
  if (n === "02") return <div className="cap-visual cap-visual-api" aria-hidden="true"><div className="cap-flow"><span>{v.user}</span><i>↔</i><strong>API</strong><i>↔</i><span>{v.data}</span></div><div className="cap-api-line"><span>POST /request</span><b>200 OK</b></div></div>;
  if (n === "03") return <div className="cap-visual cap-visual-ai" aria-hidden="true"><div className="cap-chat-question">{v.question}</div><div className="cap-chat-answer"><span>✳</span><i/><i/><i/></div><small>DATA → CONTEXT → ANSWER</small></div>;
  if (n === "04") return <div className="cap-visual cap-visual-ops" aria-hidden="true"><div className="cap-ops-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="cap-ops-status"><span>● LIVE</span><span>DB / CACHE / DEPLOY</span></div></div>;
  if (n === "05") return <div className="cap-visual cap-visual-seo" aria-hidden="true"><div className="cap-search-result"><span>{v.searchLabel}</span><strong>{v.searchTitle}</strong><i/><i/></div><div className="cap-score">{v.score}<span>PERFORMANCE</span></div></div>;
  return <div className="cap-visual cap-visual-bot" aria-hidden="true"><div className="cap-bot-flow"><span>{pick(ui.botDaily, lang)}</span><i/><span>{pick(ui.botCollect, lang)}</span><i/><strong>{pick(ui.botDone, lang)}</strong></div><small>TRIGGER → TASK → DONE</small></div>;
}

function SkillExplain({ skill, lang }: { skill: Skill; lang: Locale }) {
  return <div className="cap-explain" role="status">
    <div className="cap-explain-head"><strong>{skill.name}</strong><span>{pick(skill.kind, lang)}</span></div>
    <p>{pick(skill.what, lang)}</p>
    <p className="cap-explain-like"><Sparkles size={13} aria-hidden="true"/> <span>{pick(skill.like, lang)}</span></p>
    {skill.used && <p className="cap-explain-used"><span>{pick(ui.usedIn, lang)}</span> {pick(skill.used, lang)}</p>}
  </div>;
}

export default function Capabilities({ lang, t }: { lang: Locale; t: Dictionary["capabilities"] }) {
  const [open, setOpen] = useState<Record<string, string | null>>({});
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const total = allSkills.length;

  const glossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSkills.filter(s => (filter === "all" || s.group === filter) && (!q || [s.name, pick(s.kind, lang), pick(s.what, lang), pick(s.like, lang), s.kind.en, s.what.en].some(v => v.toLowerCase().includes(q))));
  }, [query, filter, lang]);

  return <section className="capabilities" id="capabilities" aria-labelledby="capabilities-title">
    <div className="v2-wrap">
      <div className="v2-section-label"><span aria-hidden="true">05 / WHAT I CAN DO</span><span>{t.label}</span></div>
      <div className="capabilities-heading"><div><span className="capabilities-kicker">{t.kicker}</span><h2 id="capabilities-title">{t.titleA} <em>{t.titleB}</em></h2></div><p>{pick(ui.intro, lang)}</p></div>
      <div className="cap-stats" aria-label={pick(ui.statsLabel, lang)}>
        <div><b>{num(total, lang)}</b><span>{pick(ui.statSkills, lang)}</span></div>
        <div><b>{num(skillGroups.length, lang)}</b><span>{pick(ui.statAreas, lang)}</span></div>
        <div><b>{num(2, lang)}</b><span>{pick(ui.statLive, lang)}</span></div>
        <div><b>EN · FA · FR</b><span>{pick(ui.statLangs, lang)}</span></div>
      </div>
      <div className="capabilities-grid">{skillGroups.map(g => {
        const Icon = icons[g.n as keyof typeof icons];
        const current = g.skills.find(s => s.name === open[g.n]);
        return <article className={`capability-card capability-card-${g.n}`} key={g.n}>
          <div className="capability-card-top"><span>{g.n} / {g.eyebrow}</span><Icon size={22} strokeWidth={1.6}/></div>
          <CapabilityVisual n={g.n} v={t.visual} lang={lang}/>
          <h3>{pick(g.title, lang)}</h3><p>{pick(g.detail, lang)}</p>
          <div className="capability-tags">{g.skills.map(s => <button type="button" key={s.name} aria-expanded={open[g.n] === s.name} onClick={() => setOpen(o => ({ ...o, [g.n]: o[g.n] === s.name ? null : s.name }))}>{s.name}</button>)}</div>
          {current ? <SkillExplain skill={current} lang={lang}/> : <span className="cap-hint">{pick(ui.hint, lang)}</span>}
        </article>;
      })}</div>

      <details className="cap-glossary">
        <summary><span><b>{pick(ui.glossaryTitle, lang)}</b> {pick(ui.glossaryAll, lang).replace("{n}", num(total, lang))}</span><i aria-hidden="true">+</i></summary>
        <div className="cap-glossary-tools">
          <label className="cap-search"><Search size={16} aria-hidden="true"/><span className="sr-only">{pick(ui.search, lang)}</span><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={pick(ui.searchPlaceholder, lang)}/></label>
          <div className="cap-filters" role="group" aria-label={pick(ui.filterLabel, lang)}>
            <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>{pick(ui.all, lang)}</button>
            {skillGroups.map(g => <button type="button" key={g.n} aria-pressed={filter === g.n} onClick={() => setFilter(g.n)}>{pick(g.title, lang)}</button>)}
          </div>
        </div>
        <ul className="cap-glossary-list">{glossary.map(s => <li key={s.name} className={`cap-g-${s.group}`}>
          <div className="cap-g-head"><strong>{s.name}</strong><span>{pick(s.kind, lang)}</span></div>
          <p>{pick(s.what, lang)}</p>
          <p className="cap-explain-like"><Sparkles size={13} aria-hidden="true"/> <span>{pick(s.like, lang)}</span></p>
          {s.used && <p className="cap-explain-used"><span>{pick(ui.usedIn, lang)}</span> {pick(s.used, lang)}</p>}
        </li>)}</ul>
        {glossary.length === 0 && <p className="cap-empty">{pick(ui.empty, lang)}</p>}
      </details>

      <div className="cap-actions"><a className="capabilities-cta" href="#project-brief">{t.cta} <ArrowUpLeft size={17}/></a><a className="capabilities-cta" href="#resume">{pick(ui.ctaResume, lang)} <ArrowUpLeft size={17}/></a></div>
    </div>
  </section>;
}
