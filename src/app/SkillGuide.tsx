"use client";

import { useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";

/** One skill's texts in the page's language (the server picks the locale, so only one language ships). */
export type SkillText = { name: string; group: string; kind: string; what: string; like: string; used?: string; en: string };
export type CapGroup = { n: string; title: string };
export type CapLabels = { usedIn: string; glossaryTitle: string; glossaryAll: string; search: string; placeholder: string; filter: string; all: string; empty: string };

function Explain({ s, usedIn }: { s: SkillText; usedIn: string }) {
  return <>
    <div className="cap-g-head"><strong>{s.name}</strong><span>{s.kind}</span></div>
    <p>{s.what}</p>
    <p className="cap-explain-like"><Sparkles size={13} aria-hidden="true"/> <span>{s.like}</span></p>
    {s.used && <p className="cap-explain-used"><span>{usedIn}</span> {s.used}</p>}
  </>;
}

/** Folded list of every tool in plain language, for visitors who do want the technical side. Built only when it is opened. */
export default function SkillGuide({ groups, skills, labels }: { groups: CapGroup[]; skills: SkillText[]; labels: CapLabels }) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter(s => (filter === "all" || s.group === filter) && (!q || [s.name, s.kind, s.what, s.like, s.en].some(v => v.toLowerCase().includes(q))));
  }, [skills, query, filter]);

  return <details className="cap-glossary" onToggle={e => setGuideOpen(e.currentTarget.open)}>
      <summary><span><b>{labels.glossaryTitle}</b> {labels.glossaryAll}</span><i aria-hidden="true">+</i></summary>
      {!guideOpen && <p>{skills.map(s => s.name).join(" · ")}</p>}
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
  </details>;
}
