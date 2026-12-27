"use client";

import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { calm, EASE, playOnce } from "./motion";
import "./order-path.css";

const words: Record<Locale, { title: string; stops: string[]; note: string }> = {
  fa: { title: "بعد از ارسال چه می‌شود؟", stops: ["سفارش را می‌فرستی", "ظرف ۲۴ ساعت جواب می‌دهم", "قیمت قطعی را کتبی می‌گیری", "پیش‌نمایش را می‌بینی و نظر می‌دهی", "سایتت آنلاین می‌شود"], note: "تا وقتی قیمت را تأیید نکرده‌ای، کاری شروع نمی‌شود و پولی نمی‌دهی." },
  en: { title: "What happens after you send it?", stops: ["You send the request", "I reply within 24 hours", "You get a fixed price in writing", "You see a preview and comment", "Your site goes live"], note: "Nothing starts, and you pay nothing, until you approve the price." },
  fr: { title: "Et après l’envoi ?", stops: ["Vous envoyez la demande", "Je réponds sous 24 h", "Vous recevez un prix ferme, par écrit", "Vous voyez un aperçu et le commentez", "Votre site est en ligne"], note: "Rien ne commence et vous ne payez rien tant que vous n’avez pas validé le prix." },
  ar: { title: "ماذا يحدث بعد الإرسال؟", stops: ["ترسل الطلب", "أرد خلال 24 ساعة", "تستلم سعرًا نهائيًا مكتوبًا", "ترى المعاينة وتبدي رأيك", "ينطلق موقعك"], note: "لا يبدأ أي عمل ولا تدفع شيئًا قبل أن توافق على السعر." },
};

/** The way from request to finished site in five stops. `done`: how many are behind the visitor (1 once the form was sent). */
export default function OrderPath({ lang, done = 0 }: { lang: Locale; done?: number }) {
  const t = words[lang];
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const line = el.querySelector(".op-line i")!, dots = Array.from(el.querySelectorAll(".op-dot"));
    const play = () => [
      line.animate({ transform: ["scaleY(0)", "none"] }, { duration: 1100, easing: "cubic-bezier(.4,0,.2,1)", fill: "backwards" }),
      ...dots.map((dot, i) => dot.animate({ transform: ["scale(.3)", "scale(1.18)", "none"] }, { duration: 420, delay: 80 + i * 210, easing: EASE, fill: "backwards" })),
    ];
    // Right after sending, the path is already in view: play it as the answer to the tap.
    if (done && !calm()) { play(); return; }
    return playOnce(el, play, .5);
  }, [done]);

  return <div className="op" ref={box}>
    <h3>{t.title}</h3>
    <div className="op-body">
      <span className="op-line" aria-hidden="true"><i/></span>
      <ol>{t.stops.map((stop, i) => <li key={stop} className={i < done ? "is-done" : i === done ? "is-now" : undefined}>
        <b className="op-dot" aria-hidden="true">{i < done ? <Check size={15} strokeWidth={3}/> : (i + 1).toLocaleString(lang === "fa" ? "fa-IR" : lang === "ar" ? "ar-EG" : "en")}</b><span>{stop}</span>
      </li>)}</ol>
    </div>
    <p>{t.note}</p>
  </div>;
}
