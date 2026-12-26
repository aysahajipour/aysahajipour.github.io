import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { demos, demoShot } from "@/lib/demos";
import type { Business } from "./demoContent";

export type Step = "pick" | "edit" | "order";
const steps: { id: Step; n: string; label: string }[] = [
  { id: "pick", n: "۱", label: "انتخاب" },
  { id: "edit", n: "۲", label: "ظاهر" },
  { id: "order", n: "۳", label: "سفارش" },
];

/** Page frame of the demo studio: one header with the way back and the three steps. */
export function StudioFrame({ step, onStep, busy, children }: { step: Step; /** Without it the steps only show where the visitor is. */ onStep?: (step: Step) => void; busy?: boolean; children: ReactNode }) {
  return <main className="studio" aria-busy={busy}>
    <header className="studio-header"><div className="studio-header-inner">
      <Link prefetch={false} href="/#work" className="studio-back" aria-label="بازگشت به سایت"><ArrowRight size={19} aria-hidden="true" /><span>بازگشت به سایت</span></Link>
      <ol className="studio-steps" aria-label="مرحله‌ها">{steps.map(s => {
        const inner = <><b aria-hidden="true">{s.n}</b>{s.label}</>;
        return <li key={s.id} aria-current={s.id === step ? "step" : undefined}>{onStep ? <button type="button" onClick={() => onStep(s.id)}>{inner}</button> : <span>{inner}</span>}</li>;
      })}</ol>
    </div></header>
    {children}
  </main>;
}

/** Step 1: every sample site as a picture. Plain links, so it also works before JavaScript and for search engines. */
export function TemplateGrid({ current, onPick }: { current?: Business; onPick?: (business: Business) => void }) {
  return <ul className="studio-templates">{demos.map(d => <li key={d.slug}>
    <a href={`/demo/?business=${d.slug}`} aria-current={current === d.slug ? "true" : undefined} onClick={onPick && ((e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      onPick(d.slug);
    })}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={demoShot(d.slug)} alt="" width={800} height={500} loading="lazy" decoding="async" />
      <strong>{d.name}</strong>
    </a>
  </li>)}</ul>;
}

export function PickIntro() {
  return <header className="studio-title">
    <h1>کسب‌وکارت کدام است؟</h1>
    <p>یکی را انتخاب کن. در مرحله‌ی بعد اسم و رنگ خودت را می‌گذاری و سایتت را می‌بینی.</p>
  </header>;
}
