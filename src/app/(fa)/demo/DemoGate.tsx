"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Check, LogIn, UserPlus } from "lucide-react";
import { getBackend } from "@/lib/panel/backend";
import { demoGateEnabled, demoSignupHref, hasDemoSession } from "@/lib/demoAccess";
import { demoBySlug, demos, demoShot } from "@/lib/demos";
import { PickIntro, StudioFrame, TemplateGrid } from "./StudioChrome";
import "./studio.css";
import "./demo-gate.css";

type State = "checking" | "open" | "locked";

/**
 * The demo studio is for signed-in visitors. Signed-out visitors can look through
 * the samples; the chosen one shows its screenshot and a sign-up prompt that brings them back to this exact URL.
 */
export default function DemoGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(demoGateEnabled ? "checking" : "open");

  useEffect(() => {
    if (!demoGateEnabled) return;
    let off = () => {};
    const check = async () => {
      const api = await getBackend();
      let ok = false;
      // No answer from the server is not a sign-out: a visitor who has a session here keeps working.
      try { ok = Boolean(await api.getProfile()); } catch { ok = hasDemoSession(); }
      setState(ok ? "open" : "locked");
    };
    void check();
    void getBackend().then(api => { off = api.onAuthChange(() => void check()); });
    return () => off();
  }, []);

  if (state === "open") return <>{children}</>;
  return <DemoTeaser checking={state === "checking"} />;
}

/** Signed out: the first step works for everyone; opening a chosen sample asks for the free account. */
function DemoTeaser({ checking }: { checking: boolean }) {
  const [here, setHere] = useState("/demo/");
  const [chosen, setChosen] = useState<(typeof demos)[number] | undefined>();
  useEffect(() => {
    setHere(window.location.pathname + window.location.search);
    setChosen(demoBySlug(new URLSearchParams(window.location.search).get("business") ?? ""));
  }, []);
  if (!chosen) return <StudioFrame step="pick" busy={checking}><section className="studio-page"><PickIntro /><TemplateGrid /></section></StudioFrame>;

  const signup = demoSignupHref(here);
  const login = signup.replace("signup=1&", "");
  return <StudioFrame step="edit" busy={checking}><section className="studio-page demo-lock">
    <header className="studio-title">
      <h1>سایت {chosen.name}</h1>
      <p>{chosen.does}</p>
    </header>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="demo-lock-shot" src={demoShot(chosen.slug)} alt={`تصویر سایت نمونه‌ی ${chosen.name}`} width={800} height={500} />
    {!checking && <div className="demo-lock-card">
      <h2>برای باز کردنش رایگان ثبت‌نام کن</h2>
      <p>کمتر از یک دقیقه طول می‌کشد و بعدش به همین‌جا برمی‌گردی.</p>
      <ul>
        <li><Check size={17} aria-hidden="true" /> سایت کامل را باز می‌کنی و می‌گردی</li>
        <li><Check size={17} aria-hidden="true" /> اسم، رنگ و عکس خودت را رویش می‌بینی</li>
        <li><Check size={17} aria-hidden="true" /> اگر پسندیدی، همان را سفارش می‌دهی</li>
      </ul>
      <a href={signup} className="studio-main"><UserPlus size={18} aria-hidden="true" /> ثبت‌نام رایگان</a>
      <a href={login} className="studio-alt"><LogIn size={18} aria-hidden="true" /> حساب دارم</a>
    </div>}
    <a href="/demo/" className="studio-textlink">دیدن نمونه‌های دیگر</a>
  </section></StudioFrame>;
}
