"use client";

import { useMemo, useRef, useState } from "react";
import { Search, Sparkles } from "lucide-react";

/** One skill's texts in the page's language (the server picks the locale, so only one language ships). */
export type SkillText = { name: string; group: string; kind: string; what: string; like: string; used?: string; en: string };
export type CapGroup = { n: string; title: string };
export type CapLabels = { hint: string; more: string; less: string; usedIn: string; glossaryTitle: string; glossaryAll: string; search: string; placeholder: string; filter: string; all: string; empty: string };

function Explain({ s, usedIn, status }: { s: SkillText; usedIn: string; status?: boolean }) {
  return <>
    <div className={status ? "cap-explain-head" : "cap-g-head"}><strong>{s.name}</strong><span>{s.kind}</span></div>
    <p>{s.what}</p>
    <p className="cap-explain-like"><Sparkles size={13} aria-hidden="true"/> <span>{s.like}</span></p>
    {s.used && <p className="cap-explain-used"><span>{usedIn}</span> {s.used}</p>}
  </>;
}

/**
 * Card of one skill area. Skill chips form a single tab stop (arrow keys move between them).
 * On phones only the first card starts expanded; the others show their title and summary with a toggle.
 */
function CapCard({ n, title, skills, labels, defaultOpen, children }: { n: string; title: string; skills: SkillText[]; labels: CapLabels; defaultOpen: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const [current, setCurrent] = useState<string | null>(null);
  const [focus, setFocus] = useState(0);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const skill = skills.find(s => s.name === current);

  function onKey(e: React.KeyboardEvent<HTMLDivElement>) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step = ({ ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 } as Record<string, number>)[e.key];
    const next = step === undefined ? (e.key === "Home" ? 0 : e.key === "End" ? skills.length - 1 : -1) : (focus + step + skills.length) % skills.length;
    if (next < 0) return;
    e.preventDefault();
    setFocus(next);
    chips.current[next]?.focus();
  }

  const bodyId = `cap-body-${n}`;
  return <article className={`capability-card capability-card-${n}${open ? " is-open" : ""}`}>
    {children}
    <div id={bodyId} className="cap-card-body">
      <div className="capability-tags" role="toolbar" aria-label={title} onKeyDown={onKey}>{skills.map((s, i) => <button type="button" key={s.name} ref={el => { chips.current[i] = el; }} tabIndex={i === focus ? 0 : -1} aria-expanded={current === s.name} onFocus={() => setFocus(i)} onClick={() => setCurrent(c => c === s.name ? null : s.name)}>{s.name}</button>)}</div>
      {skill ? <div className="cap-explain" role="status"><Explain s={skill} usedIn={labels.usedIn} status/></div> : <span className="cap-hint">{labels.hint}</span>}
    </div>
    <button type="button" className="cap-card-more" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(o => !o)}>{open ? labels.less : labels.more} <span aria-hidden="true">{open ? "−" : "+"}</span></button>
  </article>;
}

/**
 * Interactive part of the skills section: the six cards (their static top is rendered on the server)
 * and the plain-language guide, whose list is built only when it is opened.
 */
export default function CapabilitiesBody({ groups, skills, heads, labels }: { groups: CapGroup[]; skills: SkillText[]; heads: React.ReactNode[]; labels: CapLabels }) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter(s => (filter === "all" || s.group === filter) && (!q || [s.name, s.kind, s.what, s.like, s.en].some(v => v.toLowerCase().includes(q))));
  }, [skills, query, filter]);

  return <>
    <div className="capabilities-grid">{groups.map((g, i) => <CapCard key={g.n} n={g.n} title={g.title} skills={skills.filter(s => s.group === g.n)} labels={labels} defaultOpen={i === 0}>{heads[i]}</CapCard>)}</div>
    <details className="cap-glossary" onToggle={e => setGuideOpen(e.currentTarget.open)}>
      <summary><span><b>{labels.glossaryTitle}</b> {labels.glossaryAll}</span><i aria-hidden="true">+</i></summary>
      {guideOpen && <>
        <div className="cap-glossary-tools">
          <label className="cap-search"><Search size={16} aria-hidden="true"/><span className="sr-only">{labels.search}</span><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={labels.placeholder}/></label>
          <div className="cap-filters" role="group" aria-label={labels.filter}>
            <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>{labels.all}</button>
            {groups.map(g => <button type="button" key={g.n} aria-pressed={filter === g.n} onClick={() => setFilter(g.n)}>{g.title}</button>)}
          </div>
        </div>
        <ul className="cap-glossary-list">{list.map(s => <li key={s.name} className={`cap-g-${s.group}`}><Explain s={s} usedIn={labels.usedIn}/></li>)}</ul>
        {list.length === 0 && <p className="cap-empty" role="status">{labels.empty}</p>}
      </>}
    </details>
  </>;
}
