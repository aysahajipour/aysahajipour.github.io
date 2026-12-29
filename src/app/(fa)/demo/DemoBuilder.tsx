"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Copy, ExternalLink, Maximize2, Monitor, Smartphone, X } from "lucide-react";
import Pic from "../../Pic";
import LivePreview from "./LivePreview";
import DemoOrder from "./DemoOrder";
import FirstLook from "./FirstLook";
import { AllKinds, StudioFrame, TemplateGrid, type Step } from "./StudioChrome";
import { demoBySlug, demos, demoSite, lookShot } from "@/lib/demos";
import { getBackend } from "@/lib/panel/backend";
import { businesses, businessOrder, type Business } from "./demoContent";
import "./studio.css";

/**
 * Where the visitor is, kept in the URL hash so the phone's back button goes one step back:
 * #pick → #edit (→ #view, the preview on the whole screen) → #order.
 */
type Place = Step | "view";
function readPlace(chosen = new URLSearchParams(window.location.search).has("business")): Place {
  const hash = window.location.hash.slice(1);
  if (hash === "pick" || hash === "edit" || hash === "view" || hash === "order") return hash;
  if (hash === "request") return "order"; // links from before the steps
  return chosen ? "edit" : "pick";
}

const digits = ["۱", "۲", "۳"];
const readLook = (value: string | null) => (value === "2" || value === "3" ? Number(value) : 1);

export default function DemoBuilder() {
  const params = useSearchParams();
  const [business, setBusiness] = useState<Business>(() => businessOrder.find(b => b === params.get("business")) ?? "clinic");
  const [look, setLook] = useState(() => readLook(params.get("look")));
  const [name, setName] = useState(() => (params.get("name") || "").slice(0, 30));
  // The first render already knows the place. The address bar still shows the previous page while a link inside
  // the site is opening, so the router's own parameters decide.
  const [place, setPlace] = useState<Place>(() => readPlace(params.has("business")));
  // The builder renders only in the browser (it reads the URL), so the first render can already pick the
  // phone frame on small screens instead of switching after mount (that switch was a layout shift).
  const [small] = useState(() => window.matchMedia("(max-width: 700px)").matches);
  const [phone, setPhone] = useState(small);
  const [copied, setCopied] = useState(false);
  const step: Step = place === "view" ? "edit" : place;
  const sample = demoBySlug(business) ?? demos[0];
  const chosen = sample.looks[look - 1];
  const full = place === "view";

  useEffect(() => {
    if (window.location.hash !== `#${place}`) window.history.replaceState(window.history.state, "", `#${place}`);
    const sync = () => setPlace(readPlace());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => { window.removeEventListener("popstate", sync); window.removeEventListener("hashchange", sync); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    window.scrollTo({ top: 0, behavior: "instant" });
    // Keyboard and screen reader users continue at the title of the new step, not at the top of the page.
    const title = [...document.querySelectorAll<HTMLElement>(".studio h1")].find(h => h.offsetParent);
    if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
  }, [step]);
  // The page behind the full-screen preview stays put; Escape closes it like the back button does.
  useEffect(() => {
    if (place !== "view") return;
    document.documentElement.style.overflow = "hidden";
    const before = document.activeElement as HTMLElement | null;
    document.querySelector<HTMLElement>(".studio-preview .studio-close")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeView(); };
    window.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = ""; window.removeEventListener("keydown", onKey); before?.focus({ preventScroll: true }); };
  }, [place]);
  const openedHere = useRef(false), preview = useRef<HTMLElement>(null);
  function go(next: Place) {
    if (next === place) return;
    if (next === "view") openedHere.current = true;
    window.history.pushState(window.history.state, "", `#${next}`);
    setPlace(next);
  }
  /** Closing is the same step back as the phone's own button, so Back afterwards does not open the preview again. */
  function closeView() {
    if (openedHere.current) { openedHere.current = false; window.history.back(); return; }
    window.history.replaceState(window.history.state, "", "#edit");
    setPlace("edit");
  }

  function changeBusiness(next: Business) { setBusiness(next); setLook(1); }
  /** The current choice as a shareable URL. */
  function settingsUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("business", business);
    if (name.trim()) url.searchParams.set("name", name.trim());
    if (look > 1) url.searchParams.set("look", String(look));
    return url;
  }
  async function copyLink() {
    const text = settingsUrl().toString();
    try { await navigator.clipboard.writeText(text); }
    catch {
      // Clipboard API blocked (permissions or an insecure page): fall back to a hidden textarea.
      const area = document.createElement("textarea");
      area.value = text; area.setAttribute("readonly", ""); area.style.position = "fixed"; area.style.opacity = "0";
      document.body.append(area); area.select();
      const ok = document.execCommand("copy"); area.remove();
      if (!ok) { window.prompt("لینک طرح را کپی کن:", text); return; }
    }
    setCopied(true); window.setTimeout(() => setCopied(false), 2500);
  }
  // Keep the address bar in step with the settings, so a reload or a shared link shows the same design.
  const settingsKey = JSON.stringify([business, name, look]);
  // Nothing picked yet: "clinic" is only where the builder starts, not a choice to write down or save.
  const unpicked = step === "pick" && !params.get("business");
  useEffect(() => {
    if (unpicked) return;
    const id = window.setTimeout(() => {
      const url = settingsUrl();
      url.hash = window.location.hash;
      if (url.toString() !== window.location.href) window.history.replaceState(window.history.state, "", url);
    }, 400);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey, unpicked]);
  const [orderLink, setOrderLink] = useState("");
  useEffect(() => { setOrderLink(settingsUrl().toString()); }, [settingsKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Signed-in users: keep this design in their account (one per business type), so it is never lost
  // and shows up in their panel and in the admin panel.
  const [savedAt, setSavedAt] = useState<"idle" | "saving" | "saved">("idle");
  const firstSave = useRef(true);
  const openedWith = useRef(settingsKey);
  const edited = useRef(false);
  useEffect(() => {
    if (unpicked) { firstSave.current = false; return; }
    if (firstSave.current && !window.location.search) { firstSave.current = false; return; }
    firstSave.current = false;
    if (settingsKey !== openedWith.current) edited.current = true;
    const settings = Object.fromEntries(settingsUrl().searchParams);
    // Only looked at so far (a sample, or someone's link): it must not replace a design this visitor made before.
    const untouched = !edited.current || Object.keys(settings).every(key => key === "business");
    let cancelled = false;
    const id = window.setTimeout(async () => {
      try {
        const api = await getBackend();
        if (cancelled || !(await api.getProfile())) return;
        if (untouched && (await api.myDesigns()).some(d => d.business === business)) return;
        if (cancelled) return;
        setSavedAt("saving");
        await api.saveDesign({ business, brand: name.trim(), settings });
        if (!cancelled) setSavedAt("saved");
      } catch { if (!cancelled) setSavedAt("idle"); }
    }, 1500);
    return () => { cancelled = true; window.clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey, unpicked]);

  return <StudioFrame step={step} onStep={go}>
    {step === "pick" && <section className="studio-page">
      <FirstLook start={params.get("business") ? { business, look, name } : { name }} onOpen={c => { setBusiness(c.business); setLook(c.look); setName(c.name); go("edit"); }} />
      <AllKinds />
      <TemplateGrid current={params.get("business") ? business : undefined} onPick={next => { if (next !== business) changeBusiness(next); go("edit"); }} />
    </section>}

    {step === "edit" && <section className="studio-page studio-edit">
      <header className="studio-title" inert={full}>
        <h1>سه طراحی برای {sample.name}</h1>
        <p>هر کدام چیدمان و حال‌وهوای خودش را دارد. یکی را بزن تا زنده‌اش را ببینی.</p>
      </header>

      <fieldset className="studio-looks" inert={full}>
        <legend className="sr-only">سبک طراحی</legend>
        {sample.looks.map((l, i) => <label key={l.name} className={look === i + 1 ? "is-on" : undefined}>
          <input type="radio" name="look" checked={look === i + 1} onChange={() => setLook(i + 1)} />
          <span className="look-shot"><Pic src={lookShot(sample.slug, i + 1, small)} alt="" width={small ? 390 : 800} height={small ? 700 : 480} />{look === i + 1 && <Check size={18} aria-hidden="true" />}</span>
          <strong>{l.name}</strong>
          <small>{l.feel}</small>
        </label>)}
      </fieldset>

      <label className="studio-field studio-name" inert={full}><span>اسم کسب‌وکارت را رویش ببین</span>
        <input value={name} maxLength={30} placeholder={`مثلاً ${businesses[business].name}`} autoComplete="organization" enterKeyHint="done" onChange={e => setName(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); if (small) preview.current?.scrollIntoView({ block: "start", behavior: "smooth" }); } }} />
      </label>

      <section ref={preview} className={full ? "studio-preview is-full" : "studio-preview"} role={full ? "dialog" : undefined} aria-modal={full || undefined} aria-label="پیش‌نمایش سایت">
        <div className="studio-toolbar">
          <strong>سبک {digits[look - 1]}، {chosen.name}</strong>
          <div className="studio-tools studio-devices">
            <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor size={17} aria-hidden="true" />کامپیوتر</button>
            <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone size={17} aria-hidden="true" />موبایل</button>
          </div>
          <div className="studio-tools">
            {full
              ? <button type="button" className="studio-close" onClick={closeView}><X size={17} aria-hidden="true" />بستن</button>
              : <button type="button" onClick={() => go("view")}><Maximize2 size={16} aria-hidden="true" />تمام‌صفحه</button>}
          </div>
        </div>
        <LivePreview slug={sample.slug} look={look} brand={name.trim()} title={`نمونه‌ی ${sample.name}، سبک ${chosen.name}`} phone={phone} full={full} onEscape={() => { if (full) closeView(); }} />
        {full && <div className="full-bar">
          <div role="group" aria-label="سبک طراحی">{sample.looks.map((l, i) => <button key={l.name} type="button" aria-pressed={look === i + 1} aria-label={`سبک ${digits[i]}، ${l.name}`} onClick={() => setLook(i + 1)}>{digits[i]}</button>)}</div>
          <button type="button" className="studio-main" onClick={() => go("order")}>همین را می‌خواهم <ArrowLeft size={18} aria-hidden="true" /></button>
        </div>}
        {/* On a phone the frame would swallow the page's own scrolling, so a tap opens it on the whole screen. */}
        {small && !full && <button type="button" className="live-open" onClick={() => go("view")}><span><Maximize2 size={18} aria-hidden="true" />بازش کن و بگرد</span></button>}
      </section>

      <div className="studio-next" inert={full}>
        <button type="button" className="studio-main" onClick={() => go("order")}>همین را می‌خواهم <ArrowLeft size={18} aria-hidden="true" /></button>
        <a href={demoSite(business, look)} target="_blank" className="studio-alt">سایت کامل <ExternalLink size={16} aria-hidden="true" /></a>
        <button type="button" className="studio-alt studio-copy" onClick={copyLink}>{copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}{copied ? "کپی شد" : "کپی لینک"}</button>
        {savedAt !== "idle" && <span className="studio-saved" role="status">{savedAt === "saving" ? "در حال ذخیره…" : <><Check size={14} aria-hidden="true" /> در حسابت ذخیره شد</>}</span>}
      </div>
    </section>}

    {/* Stays mounted, so notes and choices survive going back to change the look. */}
    <div hidden={step !== "order"}><DemoOrder business={business} look={look} name={name.trim()} settings={orderLink} onEdit={() => go("edit")} onAnother={() => go("pick")} /></div>
  </StudioFrame>;
}
