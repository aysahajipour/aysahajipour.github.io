"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, LogIn, Sparkles, UserPlus } from "lucide-react";
import { getBackend } from "@/lib/panel/backend";
import { demoGateEnabled, demoSignupHref } from "@/lib/demoAccess";
import { businesses, businessOrder } from "./demoContent";
import "./studio.css";
import "./demo-gate.css";

type State = "checking" | "open" | "locked";

/**
 * The demo studio is for signed-in visitors. Signed-out visitors see the intro, a blurred
 * preview of the chosen template and a sign-up prompt that brings them back to this exact URL.
 */
export default function DemoGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(demoGateEnabled ? "checking" : "open");

  useEffect(() => {
    if (!demoGateEnabled) return;
    let off = () => {};
    const check = async () => {
      const api = await getBackend();
      let ok = false;
      try { ok = Boolean(await api.getProfile()); } catch { ok = false; }
      setState(ok ? "open" : "locked");
    };
    void check();
    void getBackend().then(api => { off = api.onAuthChange(() => void check()); });
    return () => off();
  }, []);

  if (state === "open") return <>{children}</>;
  return <DemoTeaser checking={state === "checking"} />;
}

function DemoTeaser({ checking }: { checking: boolean }) {
  const [here, setHere] = useState("/demo/");
  const [biz, setBiz] = useState<(typeof businessOrder)[number]>("restaurant");
  useEffect(() => {
    setHere(window.location.pathname + window.location.search);
    const b = new URLSearchParams(window.location.search).get("business");
    if (b && (businessOrder as readonly string[]).includes(b)) setBiz(b as (typeof businessOrder)[number]);
  }, []);
  const content = businesses[biz];
  const signup = demoSignupHref(here);
  const login = signup.replace("signup=1&", "");

  return <main className="studio builder-page demo-locked-page" aria-busy={checking}>
    <header className="studio-header"><div className="studio-header-inner">
      <Link prefetch={false} href="/" className="studio-back"><ArrowLeft size={17} /> بازگشت به سایت</Link>
      <span className="studio-label">AISA / LIVE DEMO STUDIO</span>
      <a href={signup} className="studio-header-cta">ثبت‌نام رایگان</a>
    </div></header>
    <section className="studio-intro">
      <span className="studio-kicker"><Sparkles size={15} /> قبل از سفارش، سایتت را ببین</span>
      <h1>سایت کسب‌وکارت را <em>زنده طراحی کن.</em></h1>
      <p>قالب را انتخاب کن، اسم، لوگو، رنگ، عکس و متن‌ها را عوض کن و نتیجه را همان لحظه روی یک سایت کامل ببین.</p>
    </section>
    <section className="demo-lock-stage" aria-label="پیش‌نمایش قفل‌شده">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="demo-lock-shot" src={content.images[0].src} alt="" aria-hidden="true" />
      {!checking && <div className="demo-lock-card" role="dialog" aria-labelledby="demo-lock-title">
        <span className="demo-lock-icon"><Lock size={22} aria-hidden="true" /></span>
        <h2 id="demo-lock-title">دموها فقط برای کاربران ثبت‌نام‌شده است</h2>
        <p>با یک ثبت‌نام رایگان (کمتر از یک دقیقه) دموی «{content.label}» و همهٔ قالب‌ها برایت باز می‌شود و بعد از ثبت‌نام مستقیم به همین صفحه برمی‌گردی.</p>
        <div className="demo-lock-actions">
          <a href={signup} className="demo-lock-main"><UserPlus size={17} aria-hidden="true" /> ثبت‌نام و دیدن دمو</a>
          <a href={login} className="demo-lock-alt"><LogIn size={17} aria-hidden="true" /> حساب دارم، ورود</a>
        </div>
      </div>}
    </section>
    <section className="studio-intro">
      <h2 className="demo-seo-title">قالب‌های آماده</h2>
      <ul className="demo-seo-list">{businessOrder.map(id => { const b = businesses[id]; return <li key={id}><a href={`/demo/?business=${id}`}><strong>{b.label}</strong> — {b.headline}</a></li>; })}</ul>
    </section>
  </main>;
}
