"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, Building2, CalendarDays, Coffee, CreditCard, FilePenLine, Languages, MapPin, Scissors, Search, ShoppingBag, Sparkles, UserRound, Zap, type LucideIcon } from "lucide-react";
import { saveBriefDraft } from "@/lib/leads";
import { packages, startingPrice, type PackageId } from "@/lib/packages";
import { LANG, listed, nr, to } from "@/i18n/edition";

/** What the order form calls the project (same labels as its own choices). */
function projectTypeFor(kind: string, goal: Goal, picked: Extra[]) {
  if (goal === "online") return kind === "shop" ? "فروشگاه آنلاین" : "وب‌اپلیکیشن یا پنل";
  return picked.includes("ai") ? "دستیار هوش مصنوعی" : "سایت معرفی";
}
/** The first line of the order form. */
const goalText = (goal: string, kind: string) => (kind === "other" ? goal : kind === "personal" ? `${goal} برای سایت شخصی یا نمونه‌کار` : `${goal} برای ${kinds.find(k => k.id === kind)!.label}`);
/** Answers stay for this visit, so coming back from the order form does not start over. */
const KEPT = "price-answers";

type Opt<T extends string> = { id: T; label: string; icon: LucideIcon };

const kinds: Opt<string>[] = [
  { id: "cafe", label: "کافه یا رستوران", icon: Coffee },
  { id: "shop", label: "فروشگاه", icon: ShoppingBag },
  { id: "beauty", label: "سالن زیبایی یا کلینیک", icon: Scissors },
  { id: "service", label: "شرکت یا خدمات", icon: Building2 },
  { id: "personal", label: "شخصی یا نمونه‌کار", icon: UserRound },
  { id: "other", label: "چیز دیگر", icon: Sparkles },
];

type Goal = "intro" | "content" | "online";
const goals: (Opt<Goal> & { hint: string })[] = [
  { id: "intro", label: "فقط معرفی کسب‌وکار", icon: MapPin, hint: "آدرس، خدمات، چند عکس و دکمه‌ی تماس" },
  { id: "content", label: "سایت کامل که خودم به‌روزش کنم", icon: FilePenLine, hint: "چند صفحه، وبلاگ و پنل مدیریت" },
  { id: "online", label: "فروش، سفارش یا رزرو آنلاین", icon: CreditCard, hint: "پرداخت آنلاین، حساب مشتری و مدیریت سفارش‌ها" },
];

type Extra = "lang" | "ai" | "seo" | "pay";
const extras: Opt<Extra>[] = [
  { id: "lang", label: "دو زبانه (مثلاً فارسی و انگلیسی)", icon: Languages },
  { id: "seo", label: "دیده شدن در گوگل (سئوی کامل)", icon: Search },
  { id: "pay", label: "درگاه پرداخت", icon: CreditCard },
  { id: "ai", label: "چت‌بات هوش مصنوعی که جواب مشتری را بدهد", icon: Bot },
];

const speeds: Opt<"normal" | "rush">[] = [
  { id: "normal", label: "عجله‌ای ندارم", icon: CalendarDays },
  { id: "rush", label: "هر چه زودتر", icon: Zap },
];

/** The smallest tier that covers what was picked: each tier includes everything in the one before. */
function tierFor(goal: Goal, picked: Extra[]): PackageId {
  if (goal === "online" || picked.includes("ai") || picked.includes("pay")) return "platform";
  if (goal === "content" || picked.includes("lang") || picked.includes("seo")) return "business";
  return "landing";
}

export default function PriceCalculator({ whatsapp, instagram }: { whatsapp: string; instagram: string }) {
  const [kind, setKind] = useState<string | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [picked, setPicked] = useState<Extra[]>([]);
  const [speed, setSpeed] = useState<"normal" | "rush" | null>(null);

  useEffect(() => {
    try {
      const old = JSON.parse(sessionStorage.getItem(KEPT) || "null");
      if (!old) return;
      if (kinds.some(k => k.id === old.kind)) setKind(old.kind);
      if (goals.some(g => g.id === old.goal)) setGoal(old.goal);
      if (Array.isArray(old.picked)) setPicked(extras.map(e => e.id).filter(id => old.picked.includes(id)));
      if (speeds.some(s => s.id === old.speed)) setSpeed(old.speed);
    } catch { /* storage blocked */ }
  }, []);
  useEffect(() => {
    if (!kind && !goal && !speed && !picked.length) return;
    try { sessionStorage.setItem(KEPT, JSON.stringify({ kind, goal, picked, speed })); } catch { /* storage blocked */ }
  }, [kind, goal, picked, speed]);

  const done = kind && goal && speed;
  const answered = [kind, goal, speed].filter(Boolean).length;
  const missing = !kind ? "نوع کسب‌وکار را بزن." : !goal ? "حالا بگو سایت چه کاری بکند." : !speed ? "فقط مانده بگویی کی آماده باشد." : "قیمتت آماده است.";
  const tier = goal ? tierFor(goal, picked) : null;
  const pkg = tier ? packages[LANG].items.find(i => i.id === tier)! : null;
  const toggle = (e: Extra) => setPicked(p => (p.includes(e) ? p.filter(x => x !== e) : [...p, e]));

  const summary = done && pkg
    ? [
        "سلام، از صفحه‌ی محاسبه‌ی هزینه می‌آیم.",
        `کسب‌وکار: ${kinds.find(k => k.id === kind)!.label}`,
        `نیاز: ${goals.find(g => g.id === goal)!.label}`,
        picked.length ? `امکانات: ${listed(picked.map(e => extras.find(x => x.id === e)!.label))}` : "",
        `زمان: ${speeds.find(s => s.id === speed)!.label}`,
        `بسته‌ی پیشنهادی: ${pkg.name} (از ${startingPrice(pkg.id, LANG)})`,
      ].filter(Boolean).join("\n")
    : "";
  const waHref = whatsapp ? `${whatsapp}${whatsapp.includes("?") ? "&" : "?"}text=${encodeURIComponent(summary)}` : "";

  return (
    <div className="calc">
      <div className="calc-progress" role="status">
        <i style={{ transform: `scaleX(${answered / 3})` }} aria-hidden="true"/>
        <span>{missing}</span>{!done && <small>{nr(answered)} از ۳</small>}{done && <a href="#calc-result">دیدن قیمت ↓</a>}
      </div>
      <fieldset className="calc-step">
        <legend><span>۱</span> چه کسب‌وکاری داری؟</legend>
        <div className="calc-opts">
          {kinds.map(o => (
            <button type="button" key={o.id} aria-pressed={kind === o.id} onClick={() => setKind(o.id)}><o.icon aria-hidden="true"/>{o.label}</button>
          ))}
        </div>
      </fieldset>

      <fieldset className="calc-step">
        <legend><span>۲</span> سایت قرار است چه کاری برایت بکند؟</legend>
        <div className="calc-opts calc-opts-wide">
          {goals.map(o => (
            <button type="button" key={o.id} aria-pressed={goal === o.id} onClick={() => setGoal(o.id)}><o.icon aria-hidden="true"/><span>{o.label}<small>{o.hint}</small></span></button>
          ))}
        </div>
      </fieldset>

      <fieldset className="calc-step">
        <legend><span>۳</span> این‌ها را هم می‌خواهی؟ <small>(اختیاری)</small></legend>
        <div className="calc-opts">
          {extras.map(o => (
            <button type="button" key={o.id} aria-pressed={picked.includes(o.id)} onClick={() => toggle(o.id)}><o.icon aria-hidden="true"/>{o.label}</button>
          ))}
        </div>
      </fieldset>

      <fieldset className="calc-step">
        <legend><span>۴</span> کی آماده باشد؟</legend>
        <div className="calc-opts">
          {speeds.map(o => (
            <button type="button" key={o.id} aria-pressed={speed === o.id} onClick={() => setSpeed(o.id)}><o.icon aria-hidden="true"/>{o.label}</button>
          ))}
        </div>
      </fieldset>

      <section id="calc-result" className={`calc-result${done ? " is-ready" : ""}`} aria-live="polite">
        {done && pkg ? (
          <>
            <span className="free-kicker">بسته‌ی مناسب تو</span>
            <h2>{pkg.name}</h2>
            <p className="calc-price">از <strong>{startingPrice(pkg.id, LANG)}</strong></p>
            <p className="calc-time">{pkg.time}{speed === "rush" ? " (برای تحویل زودتر، زمان‌بندی دقیق را با هم می‌چینیم)" : ""}</p>
            <p>{pkg.summary}</p>
            <ul>{pkg.base && <li><b>{pkg.base}</b></li>}{pkg.includes.map(i => <li key={i}>{i}</li>)}</ul>
            <p className="calc-note">این قیمت شروع بسته است. قیمت قطعی پیش از شروع کار، کتبی اعلام می‌شود. {pkg.id === "platform" && "اگر کارت از این بزرگ‌تر است، رایگان بررسی‌اش می‌کنم."}</p>
            <div className="free-cta-row">
              <a className="free-btn" href={to("/#project-brief")} onClick={() => saveBriefDraft({ pkg: pkg.name, notes: summary.split("\n").slice(1, -1).join("\n"), goal: goalText(goals.find(g => g.id === goal)!.label, kind), projectType: projectTypeFor(kind, goal, picked) })}>ثبت سفارش با همین انتخاب‌ها</a>
              {waHref && <a className="free-btn free-btn-ghost" href={waHref} target="_blank" rel="noopener noreferrer">ارسال همین خلاصه در واتساپ</a>}
              <Link prefetch={false} className="free-btn free-btn-ghost" href={to("/demo/")}>اول دموی رایگان سایتت را ببین</Link>
              <a className="free-btn free-btn-ghost" href={instagram} target="_blank" rel="noopener noreferrer">دایرکت اینستاگرام</a>
            </div>
          </>
        ) : (
          <p className="calc-wait">به سؤال‌ها جواب بده تا بسته‌ی مناسب و قیمتش این‌جا بیاید.</p>
        )}
      </section>
    </div>
  );
}
