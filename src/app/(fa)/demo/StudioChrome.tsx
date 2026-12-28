import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LanguageSwitcher from "../../LanguageSwitcher";
import DemoCover from "../../DemoCover";
import { demos } from "@/lib/demos";
import type { Business } from "./demoContent";
import { LANG, to } from "@/i18n/edition";

export type Step = "pick" | "edit" | "order";
const steps: { id: Step; n: string; label: string }[] = [
  { id: "pick", n: "۱", label: "انتخاب" },
  { id: "edit", n: "۲", label: "سبک" },
  { id: "order", n: "۳", label: "سفارش" },
];

/** Page frame of the demo studio: one header with the way back and the three steps. */
export function StudioFrame({ step, onStep, busy, children }: { step: Step; /** Without it the steps only show where the visitor is. */ onStep?: (step: Step) => void; busy?: boolean; children: ReactNode }) {
  return <main className="studio" aria-busy={busy}>
    <header className="studio-header"><div className="studio-header-inner">
      <Link prefetch={false} href={to("/#work")} className="studio-back" aria-label="بازگشت به سایت"><ArrowRight size={19} aria-hidden="true" /><span>بازگشت به سایت</span></Link>
      <ol className="studio-steps" aria-label="مرحله‌ها">{steps.map(s => {
        const inner = <><b aria-hidden="true">{s.n}</b>{s.label}</>;
        return <li key={s.id} aria-current={s.id === step ? "step" : undefined}>{onStep ? <button type="button" onClick={() => onStep(s.id)}>{inner}</button> : <span>{inner}</span>}</li>;
      })}</ol>
      <LanguageSwitcher lang={LANG} label="زبان سایت"/>
    </div></header>
    {children}
  </main>;
}

/** Step 1: every sample site as a picture. Plain links, so it also works before JavaScript and for search engines. */
export function TemplateGrid({ current, onPick }: { current?: Business; onPick?: (business: Business) => void }) {
  return <ul className="studio-templates">{demos.map(d => <li key={d.slug}>
    <a href={to(`/demo/?business=${d.slug}`)} aria-current={current === d.slug ? "true" : undefined} onClick={onPick && ((e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      onPick(d.slug);
    })}>
      <span className="studio-cover"><DemoCover slug={d.slug} /></span>
      <strong>{d.name}</strong>
    </a>
  </li>)}</ul>;
}

export function PickIntro() {
  return <header className="studio-title">
    <h1>کسب‌وکارت <em>کدام</em> است؟</h1>
    <p>برای هر کدام سه طراحی کاملاً متفاوت آماده است. یکی را انتخاب کن تا هر سه را زنده ببینی.</p>
  </header>;
}
