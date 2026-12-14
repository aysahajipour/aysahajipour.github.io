"use client";

import { useMemo, useState } from "react";
import { ArrowUpLeft, Blocks, Bot, Gauge, Layers3, Search, ServerCog, Sparkles, Workflow } from "lucide-react";
import { allSkills, pick, skillGroups, type Skill } from "@/lib/skills";
import "./capabilities.css";
import "./capabilities-visual.css";
import "./capabilities-atlas.css";

const icons = { "01": Layers3, "02": Blocks, "03": Bot, "04": ServerCog, "05": Gauge, "06": Workflow } as const;
const faDigits = (n: number) => n.toLocaleString("fa-IR");

function CapabilityVisual({ n }: { n: string }) {
  if (n === "01") return <div className="cap-visual cap-visual-ui" aria-hidden="true"><div className="cap-browser"><span className="cap-dots">● ● ●</span><div className="cap-browser-body"><i/><div><b/><b/><small/></div></div></div><span className="cap-visual-note">RESPONSIVE / READY</span></div>;
  if (n === "02") return <div className="cap-visual cap-visual-api" aria-hidden="true"><div className="cap-flow"><span>کاربر</span><i>↔</i><strong>API</strong><i>↔</i><span>داده</span></div><div className="cap-api-line"><span>POST /request</span><b>200 OK</b></div></div>;
  if (n === "03") return <div className="cap-visual cap-visual-ai" aria-hidden="true"><div className="cap-chat-question">از فایل‌های من پاسخ بده ✦</div><div className="cap-chat-answer"><span>✳</span><i/><i/><i/></div><small>DATA → CONTEXT → ANSWER</small></div>;
  if (n === "04") return <div className="cap-visual cap-visual-ops" aria-hidden="true"><div className="cap-ops-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="cap-ops-status"><span>● LIVE</span><span>DB / CACHE / DEPLOY</span></div></div>;
  if (n === "05") return <div className="cap-visual cap-visual-seo" aria-hidden="true"><div className="cap-search-result"><span>یکسل / نتیجهٔ جست‌وجو</span><strong>صفحه‌ای که پیدا می‌شود</strong><i/><i/></div><div className="cap-score">۹۸<span>PERFORMANCE</span></div></div>;
  return <div className="cap-visual cap-visual-bot" aria-hidden="true"><div className="cap-bot-flow"><span>⏰ هر روز ۹ صبح</span><i/><span>جمع‌آوری داده</span><i/><strong>گزارش در تلگرام ✓</strong></div><small>TRIGGER → TASK → DONE</small></div>;
}

function SkillExplain({ skill }: { skill: Skill }) {
  return <div className="cap-explain" role="status">
    <div className="cap-explain-head"><strong>{skill.name}</strong><span>{pick(skill.kind)}</span></div>
    <p>{pick(skill.what)}</p>
    <p className="cap-explain-like"><Sparkles size={13} aria-hidden="true"/> <span>{pick(skill.like)}</span></p>
    {skill.used && <p className="cap-explain-used"><span>در کار واقعی:</span> {pick(skill.used)}</p>}
  </div>;
}

export default function Capabilities() {
  const [open, setOpen] = useState<Record<string, string | null>>({});
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const total = allSkills.length;

  const glossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSkills.filter(s => (filter === "all" || s.group === filter) && (!q || [s.name, pick(s.kind), pick(s.what), s.kind.en, s.what.en].some(v => v.toLowerCase().includes(q))));
  }, [query, filter]);

  return <section className="capabilities" id="capabilities" aria-labelledby="capabilities-title">
    <div className="v2-wrap">
      <div className="v2-section-label"><span>05 / WHAT I CAN DO</span><span>— توانایی‌ها</span></div>
      <div className="capabilities-heading"><div><span className="capabilities-kicker">از رابط کاربری تا زیرساخت</span><h2 id="capabilities-title">از رابط تا سرور، <em>دست‌به‌کد.</em></h2></div><p>در پروژه‌های واقعی با این ابزارها کار کرده‌ام. لازم نیست برنامه‌نویس باشی: روی هر نام بزن تا به زبان ساده بگویم چیست و به چه دردی می‌خورد.</p></div>
      <div className="cap-stats" aria-label="خلاصهٔ مهارت‌ها">
        <div><b>{faDigits(total)}</b><span>مهارت و ابزار</span></div>
        <div><b>{faDigits(skillGroups.length)}</b><span>حوزهٔ تخصصی</span></div>
        <div><b>{faDigits(2)}</b><span>محصول در حال اجرا</span></div>
        <div><b>EN · FA · FR</b><span>زبان‌های همکاری</span></div>
      </div>
      <div className="capabilities-grid">{skillGroups.map(g => {
        const Icon = icons[g.n as keyof typeof icons];
        const current = g.skills.find(s => s.name === open[g.n]);
        return <article className={`capability-card capability-card-${g.n}`} key={g.n}>
          <div className="capability-card-top"><span>{g.n} / {g.eyebrow}</span><Icon size={22} strokeWidth={1.6}/></div>
          <CapabilityVisual n={g.n}/>
          <h3>{pick(g.title)}</h3><p>{pick(g.detail)}</p>
          <div className="capability-tags">{g.skills.map(s => <button type="button" key={s.name} aria-expanded={open[g.n] === s.name} onClick={() => setOpen(o => ({ ...o, [g.n]: o[g.n] === s.name ? null : s.name }))}>{s.name}</button>)}</div>
          {current ? <SkillExplain skill={current}/> : <span className="cap-hint">روی یکی از نام‌ها بزن ↑</span>}
        </article>;
      })}</div>

      <details className="cap-glossary">
        <summary><span><b>راهنمای ساده</b> همهٔ {faDigits(total)} مهارت، بدون اصطلاح فنی</span><i aria-hidden="true">+</i></summary>
        <div className="cap-glossary-tools">
          <label className="cap-search"><Search size={16} aria-hidden="true"/><span className="sr-only">جست‌وجوی مهارت</span><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="مثلاً: پایگاه داده، PostgreSQL، پرداخت…"/></label>
          <div className="cap-filters" role="group" aria-label="فیلتر حوزه">
            <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>همه</button>
            {skillGroups.map(g => <button type="button" key={g.n} aria-pressed={filter === g.n} onClick={() => setFilter(g.n)}>{pick(g.title)}</button>)}
          </div>
        </div>
        <ul className="cap-glossary-list">{glossary.map(s => <li key={s.name} className={`cap-g-${s.group}`}>
          <div className="cap-g-head"><strong>{s.name}</strong><span>{pick(s.kind)}</span></div>
          <p>{pick(s.what)}</p>
          <p className="cap-explain-like"><Sparkles size={13} aria-hidden="true"/> <span>{pick(s.like)}</span></p>
          {s.used && <p className="cap-explain-used"><span>در کار واقعی:</span> {pick(s.used)}</p>}
        </li>)}</ul>
        {glossary.length === 0 && <p className="cap-empty">چیزی پیدا نشد. واژهٔ دیگری امتحان کن یا مستقیم بپرس.</p>}
      </details>

      <div className="cap-actions"><a className="capabilities-cta" href="#project-brief">دربارهٔ پروژه‌ات صحبت کنیم <ArrowUpLeft size={17}/></a><a className="capabilities-cta" href="#resume">دیدن رزومه <ArrowUpLeft size={17}/></a></div>
    </div>
  </section>;
}
