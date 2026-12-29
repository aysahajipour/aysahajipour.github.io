"use client";

import { useEffect, useLayoutEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Check, LogIn, UserPlus } from "lucide-react";
import { getBackend } from "@/lib/panel/backend";
import { demoGateEnabled, demoSignupHref, canOpenDemos, hasDemoSession } from "@/lib/demoAccess";
import Pic from "../../Pic";
import PlayStage from "../../PlayStage";
import SignupPrompt from "../../SignupPrompt";
import { ACCOUNT_READY, askAccount } from "@/lib/askAccount";
import { demoBySlug, demos, lookShot } from "@/lib/demos";
import FirstLook, { choiceUrl, type FirstChoice } from "./FirstLook";
import { AllKinds, StudioFrame, TemplateGrid } from "./StudioChrome";
import "./studio.css";
import "./demo-gate.css";
import { to } from "@/i18n/edition";

/** The sign-up window lets the visitor see the first designs before it opens by itself, in ms. */
const LOOK_FIRST = 9000;

type State = "checking" | "open" | "locked";

/**
 * The demo studio is for signed-in visitors. Signed-out visitors can look through
 * the samples; the chosen one shows its screenshot and a sign-up prompt that brings them back to this exact URL.
 */
export default function DemoGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(demoGateEnabled ? "checking" : "open");

  // A visitor with a session here sees the builder at once; the check below only takes it away if the account is gone.
  useLayoutEffect(() => { if (demoGateEnabled && canOpenDemos()) setState("open"); }, []);
  useEffect(() => {
    if (!demoGateEnabled) return;
    let off = () => {};
    const check = async () => {
      let ok = false;
      // No answer from the server is not a sign-out: a visitor who has a session here keeps working.
      try { ok = Boolean(await (await getBackend()).getProfile()) && canOpenDemos(); } catch { ok = canOpenDemos(); }
      setState(ok ? "open" : "locked");
    };
    void check();
    void getBackend().then(api => { off = api.onAuthChange(() => void check()); }).catch(() => { /* the window below tells us */ });
    // Signed in through the window on this page, also when the line above could not start listening.
    const onReady = () => void check();
    window.addEventListener(ACCOUNT_READY, onReady);
    return () => { off(); window.removeEventListener(ACCOUNT_READY, onReady); };
  }, []);

  // The right page is in place now: lift the cover that the script in the head put on (theme.ts).
  useEffect(() => { delete document.documentElement.dataset.chosen; }, []);

  if (state === "open") return <>{children}</>;
  return <DemoTeaser checking={state === "checking"} />;
}

/** Signed out: the first step works for everyone; opening a chosen sample asks for the free account. */
function DemoTeaser({ checking }: { checking: boolean }) {
  const [here, setHere] = useState(to("/demo/"));
  const [chosen, setChosen] = useState<(typeof demos)[number] | undefined>();
  /** Signed in already; only the mobile number is missing. */
  const [member, setMember] = useState(false);
  useLayoutEffect(() => {
    setHere(window.location.pathname + window.location.search);
    setMember(hasDemoSession());
    setChosen(demoBySlug(new URLSearchParams(window.location.search).get("business") ?? ""));
  }, []);
  /** What the visitor chose on the first screen; the window that opens by itself then speaks of that site. */
  const [liked, setLiked] = useState<FirstChoice | undefined>();
  if (!chosen) return <StudioFrame step="pick" busy={checking}><section className="studio-page">
    <FirstLook onChange={setLiked} /><AllKinds /><TemplateGrid />
    {!checking && <SignupPrompt wait={LOOK_FIRST} wanted={liked && { next: choiceUrl(liked), name: liked.name || demoBySlug(liked.business)?.name }} />}
  </section></StudioFrame>;

  const signup = demoSignupHref(here);
  const wanted = { next: here, name: chosen.name };
  const ask = (e: MouseEvent) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey && askAccount(wanted)) e.preventDefault(); };
  const login = signup.replace("signup=1&", "");
  return <StudioFrame step="edit" busy={checking}><section className="studio-page demo-lock">
    <header className="studio-title">
      <h1>سایت {chosen.name}</h1>
      <p>{chosen.does}</p>
    </header>
    <ul className="lock-looks" aria-label="سه طراحی این سایت">
      {chosen.looks.map((l, i) => <li key={l.name}><a href={signup} onClick={ask}>
        <span className="look-shot"><Pic src={lookShot(chosen.slug, i + 1, true)} alt="" width={390} height={700} /></span>
        <strong>{l.name}</strong>
      </a></li>)}
    </ul>
    <div className="demo-lock-card" inert={checking} style={checking ? { visibility: "hidden" } : undefined}>
      <h2>{member ? "فقط شماره‌ی موبایلت مانده" : "برای باز کردنش رایگان ثبت‌نام کن"}</h2>
      <p>{member ? "یک بار می‌نویسی و همه‌ی نمونه‌ها باز می‌شوند." : "کمتر از یک دقیقه طول می‌کشد و بعدش به همین‌جا برمی‌گردی."}</p>
      <ul>
        <li><Check size={17} aria-hidden="true" /> سه طراحی متفاوتش را زنده می‌بینی و می‌گردی</li>
        <li><Check size={17} aria-hidden="true" /> اسم خودت را رویش می‌بینی</li>
        <li><Check size={17} aria-hidden="true" /> اگر پسندیدی، همان را سفارش می‌دهی</li>
      </ul>
      <a href={member ? login : signup} onClick={ask} className="studio-main"><UserPlus size={18} aria-hidden="true" /> {member ? "نوشتن شماره" : "ثبت‌نام رایگان"}</a>
      {!member && <a href={login} onClick={ask} className="studio-alt"><LogIn size={18} aria-hidden="true" /> حساب دارم</a>}
    </div>
    <PlayStage only={chosen.slug} />
    {!checking && <SignupPrompt wanted={wanted} />}
    <a href={to("/demo/")} className="studio-textlink">دیدن نمونه‌های دیگر</a>
  </section></StudioFrame>;
}
