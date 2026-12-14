import { ArrowUpLeft, MousePointerClick, Search, Waypoints } from "lucide-react";
import type { Dictionary } from "@/i18n";
import "./intro-story.css";

const icons = [Search, Waypoints, MousePointerClick];

export default function IntroStory({ t, kicker }: { t: Dictionary["intro"]; kicker: string }) {
  const outcomes = t.outcomes.map((o, i) => ({ ...o, n: `0${i + 1}`, icon: icons[i] }));
  return <section className="intro-story" aria-labelledby="intro-story-title"><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">{kicker}</span><span>{t.label}</span></div>
    <div className="intro-story-main"><div className="intro-story-title"><span>{t.kicker}</span><h2 id="intro-story-title">{t.titleA} <em>{t.titleB}</em></h2></div><div className="intro-story-copy"><p>{t.body}</p><a href="#services">{t.link} <ArrowUpLeft size={17}/></a></div></div>
    <div className="intro-story-outcomes">{outcomes.map(({ n, icon: Icon, title, text }) => <div key={n}><div className="intro-story-outcome-top"><span>{n} /</span><Icon size={20} strokeWidth={1.6}/></div><h3>{title}</h3><p>{text}</p></div>)}</div>
  </div></section>;
}
