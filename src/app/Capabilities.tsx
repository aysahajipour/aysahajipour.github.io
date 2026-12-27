import { ArrowUpLeft } from "lucide-react";
import NeedsBuilder, { type TierText } from "./NeedsBuilder";
import SkillGuide from "./SkillGuide";
import type { Dictionary } from "@/i18n";
import { allSkills, num, pick, skillGroups, skillName, skillsUi as ui, type Locale } from "@/lib/skills";
import { formatToman, formatUsd, packagesFor, usdOf, type PackageId } from "@/lib/packages";
import "./capabilities.css";
import "./capabilities-atlas.css";

export default function Capabilities({ lang, t, kicker }: { lang: Locale; t: Dictionary["capabilities"]; kicker: string }) {
  const items = packagesFor(lang)?.items;
  const tiers = items && Object.fromEntries(items.map(p => [p.id, { name: p.name, time: p.time, price: lang === "fa" ? formatToman(p.id, lang) : formatUsd(usdOf(p.id)) }])) as Record<PackageId, TierText> | undefined;
  return <section className="capabilities" id="capabilities" aria-labelledby="capabilities-title">
    <div className="v2-wrap">
      <div className="v2-section-label"><span aria-hidden="true">{kicker}</span><span>{t.label}</span></div>
      <div className="capabilities-heading"><div><h2 id="capabilities-title">{t.titleA} <em>{t.titleB}</em></h2></div><p>{t.body}</p></div>
      {tiers && <NeedsBuilder lang={lang} tiers={tiers}/>}
      <SkillGuide
        groups={skillGroups.map(g => ({ n: g.n, title: pick(g.title, lang) }))}
        skills={allSkills.map(s => ({ name: skillName(s.name, lang), group: s.group, kind: pick(s.kind, lang), what: pick(s.what, lang), like: pick(s.like, lang), used: s.used && pick(s.used, lang), en: lang === "en" ? "" : `${s.name} ${s.kind.en}` }))}
        labels={{ usedIn: pick(ui.usedIn, lang), glossaryTitle: pick(ui.glossaryTitle, lang), glossaryAll: pick(ui.glossaryAll, lang).replace("{n}", num(allSkills.length, lang)), search: pick(ui.search, lang), placeholder: pick(ui.searchPlaceholder, lang), filter: pick(ui.filterLabel, lang), all: pick(ui.all, lang), empty: pick(ui.empty, lang) }}/>

      <div className="cap-actions"><a className="capabilities-cta" href="#project-brief">{t.cta} <ArrowUpLeft size={17}/></a>{/* The Persian home page has no resume section. */}
        {lang !== "fa" && <a className="capabilities-cta" href="#resume">{pick(ui.ctaResume, lang)} <ArrowUpLeft size={17}/></a>}</div>
    </div>
  </section>;
}
