import { ArrowUpLeft, Blocks, Bot, Gauge, Layers3, ServerCog, Workflow } from "lucide-react";
import CodeReveal from "./CodeReveal";
import CapabilitiesBody from "./CapabilitiesClient";
import type { Dictionary } from "@/i18n";
import { allSkills, num, pick, skillGroups, skillName, skillsUi as ui, type Locale } from "@/lib/skills";
import "./capabilities.css";
import "./capabilities-visual.css";
import "./capabilities-atlas.css";

const icons = { "01": Layers3, "02": Blocks, "03": Bot, "04": ServerCog, "05": Gauge, "06": Workflow } as const;

function CapabilityVisual({ n, v, lang }: { n: string; v: Dictionary["capabilities"]["visual"]; lang: Locale }) {
  if (n === "01") return <div className="cap-visual cap-visual-ui" aria-hidden="true"><div className="cap-browser"><span className="cap-dots">● ● ●</span><div className="cap-browser-body"><i/><div><b/><b/><small/></div></div></div><span className="cap-visual-note">{v.responsive}</span></div>;
  if (n === "02") return <div className="cap-visual cap-visual-api" aria-hidden="true"><div className="cap-flow"><span>{v.user}</span><i>↔</i><strong>API</strong><i>↔</i><span>{v.data}</span></div><div className="cap-api-line"><span>POST /request</span><b>200 OK</b></div></div>;
  if (n === "03") return <div className="cap-visual cap-visual-ai" aria-hidden="true"><div className="cap-chat-question">{v.question}</div><div className="cap-chat-answer"><span>✳</span><i/><i/><i/></div><small>{v.aiFlow}</small></div>;
  if (n === "04") return <div className="cap-visual cap-visual-ops" aria-hidden="true"><div className="cap-ops-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="cap-ops-status"><span>{v.live}</span><span>{v.ops}</span></div></div>;
  if (n === "05") return <div className="cap-visual cap-visual-seo" aria-hidden="true"><div className="cap-search-result"><span>{v.searchLabel}</span><strong>{v.searchTitle}</strong><i/><i/></div><div className="cap-score">{v.score}<span>{v.perf}</span></div></div>;
  return <div className="cap-visual cap-visual-bot" aria-hidden="true"><div className="cap-bot-flow"><span>{pick(ui.botDaily, lang)}</span><i/><span>{pick(ui.botCollect, lang)}</span><i/><strong>{pick(ui.botDone, lang)}</strong></div><small>{v.botFlow}</small></div>;
}

export default function Capabilities({ lang, t, kicker }: { lang: Locale; t: Dictionary["capabilities"]; kicker: string }) {
  const total = allSkills.length;

  return <section className="capabilities" id="capabilities" aria-labelledby="capabilities-title">
    <div className="v2-wrap">
      <div className="v2-section-label"><span aria-hidden="true">{kicker}</span><span>{t.label}</span></div>
      <div className="capabilities-heading"><div><span className="capabilities-kicker">{t.kicker}</span><h2 id="capabilities-title">{t.titleA} <em>{t.titleB}</em></h2></div><p>{pick(ui.intro, lang)}</p></div>
      <CodeReveal lang={lang}/>
      <div className="cap-stats" aria-label={pick(ui.statsLabel, lang)}>
        <div><b>{num(total, lang)}</b><span>{pick(ui.statSkills, lang)}</span></div>
        <div><b>{num(skillGroups.length, lang)}</b><span>{pick(ui.statAreas, lang)}</span></div>
        <div><b>{num(2, lang)}</b><span>{pick(ui.statLive, lang)}</span></div>
        <div><b className="cap-stat-langs">FA · EN · FR · AR</b><span>{pick(ui.statLangs, lang)}</span></div>
      </div>
      <CapabilitiesBody
        groups={skillGroups.map(g => ({ n: g.n, title: pick(g.title, lang) }))}
        skills={allSkills.map(s => ({ name: skillName(s.name, lang), group: s.group, kind: pick(s.kind, lang), what: pick(s.what, lang), like: pick(s.like, lang), used: s.used && pick(s.used, lang), en: lang === "en" ? "" : `${s.name} ${s.kind.en}` }))}
        heads={skillGroups.map(g => {
          const Icon = icons[g.n as keyof typeof icons];
          return <div className="cap-card-head" key={g.n}>
            <div className="capability-card-top"><span>{g.n} / {pick(g.eyebrow, lang)}</span><Icon size={22} strokeWidth={1.6} aria-hidden="true"/></div>
            <CapabilityVisual n={g.n} v={t.visual} lang={lang}/>
            <h3>{pick(g.title, lang)}</h3><p>{pick(g.detail, lang)}</p>
          </div>;
        })}
        labels={{ hint: pick(ui.hint, lang), more: pick(ui.more, lang), less: pick(ui.less, lang), usedIn: pick(ui.usedIn, lang), glossaryTitle: pick(ui.glossaryTitle, lang), glossaryAll: pick(ui.glossaryAll, lang).replace("{n}", num(total, lang)), search: pick(ui.search, lang), placeholder: pick(ui.searchPlaceholder, lang), filter: pick(ui.filterLabel, lang), all: pick(ui.all, lang), empty: pick(ui.empty, lang) }}/>

      <div className="cap-actions"><a className="capabilities-cta" href="#project-brief">{t.cta} <ArrowUpLeft size={17}/></a><a className="capabilities-cta" href="#resume">{pick(ui.ctaResume, lang)} <ArrowUpLeft size={17}/></a></div>
    </div>
  </section>;
}
