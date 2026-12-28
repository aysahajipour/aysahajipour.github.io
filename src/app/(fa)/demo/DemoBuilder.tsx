"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Copy, ExternalLink, ImagePlus, Maximize2, Monitor, RotateCcw, Smartphone, Upload, X } from "lucide-react";
import SitePreview, { type PreviewConfig } from "./SitePreview";
import ProtectedStage from "./ProtectedStage";
import DemoOrder from "./DemoOrder";
import { PickIntro, StudioFrame, TemplateGrid, type Step } from "./StudioChrome";
import { demoBySlug, demoSite } from "@/lib/demos";
import { getBackend } from "@/lib/panel/backend";
import { accentPresets, businesses, businessOrder, cornerLabels, layoutLabels, surfaceLabels, type Business, type Corners, type HeroLayout, type Surface } from "./demoContent";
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

const hex = /^#[0-9a-f]{6}$/i;
const pick = <T extends string>(value: string | null, options: readonly T[], fallback: T): T => options.includes(value as T) ? value as T : fallback;
const clip = (value: string | null, max: number) => (value || "").slice(0, max);
const MAX_UPLOAD = 6 * 1024 * 1024;

type Texts = { brand: string; headline: string; subline: string; cta: string; city: string; phone: string };
const emptyTexts: Texts = { brand: "", headline: "", subline: "", cta: "", city: "", phone: "" };
/** Optional texts, under "more settings"; the name has its own field at the top. */
const textFields: { key: Exclude<keyof Texts, "brand">; label: string; max: number; multiline?: boolean }[] = [
  { key: "headline", label: "تیتر اصلی", max: 60 },
  { key: "subline", label: "توضیح زیر تیتر", max: 160, multiline: true },
  { key: "cta", label: "متن دکمه‌ی اصلی", max: 24 },
  { key: "city", label: "شهر یا محله", max: 30 },
  { key: "phone", label: "شماره‌ی تماس نمایشی", max: 20 },
];

export default function DemoBuilder() {
  const params = useSearchParams();
  const [business, setBusiness] = useState<Business>(() => pick(params.get("business"), businessOrder, "clinic"));
  const content = businesses[business];
  const [texts, setTexts] = useState<Texts>(() => ({ brand: clip(params.get("name"), 30), headline: clip(params.get("headline"), 60), subline: clip(params.get("subline"), 160), cta: clip(params.get("cta"), 24), city: clip(params.get("city"), 30), phone: clip(params.get("phone"), 20) }));
  const [accent, setAccent] = useState<string | null>(() => { const value = params.get("accent"); return value && hex.test(value) ? value : null; });
  const [layout, setLayout] = useState<HeroLayout | null>(() => { const v = params.get("layout"); return v && v in layoutLabels ? v as HeroLayout : null; });
  const [surface, setSurface] = useState<Surface | null>(() => { const v = params.get("surface"); return v && v in surfaceLabels ? v as Surface : null; });
  const [corners, setCorners] = useState<Corners>(() => pick(params.get("corners"), ["sharp", "soft", "round"] as const, "soft"));
  const [imageIndex, setImageIndex] = useState(() => Math.min(2, Math.max(0, Number(params.get("img")) || 0)));
  const [customImage, setCustomImage] = useState<{ url: string; name: string } | null>(null);
  const [logo, setLogo] = useState<{ url: string; name: string } | null>(null);
  const [uploadError, setUploadError] = useState("");
  // The first render already knows the place. The address bar still shows the previous page while a link inside
  // the site is opening, so the router's own parameters decide.
  const [place, setPlace] = useState<Place>(() => readPlace(params.has("business")));
  // The builder renders only in the browser (it reads the URL), so the first render can already pick the
  // phone frame on small screens instead of switching after mount (that switch was a layout shift).
  const [device, setDevice] = useState<"desktop" | "mobile">(() => typeof window !== "undefined" && window.matchMedia("(max-width: 700px)").matches ? "mobile" : "desktop");
  const [copied, setCopied] = useState(false);
  const step: Step = place === "view" ? "edit" : place;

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
  }, [step]);
  // The page behind the full-screen preview stays put; Escape closes it like the back button does.
  useEffect(() => {
    if (place !== "view") return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeView(); };
    window.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [place]);
  const openedHere = useRef(false);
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

  useEffect(() => () => { if (customImage) URL.revokeObjectURL(customImage.url); }, [customImage]);
  useEffect(() => () => { if (logo) URL.revokeObjectURL(logo.url); }, [logo]);

  const config: PreviewConfig = {
    business,
    brand: texts.brand.trim() || content.name,
    headline: texts.headline.trim() || content.headline,
    subline: texts.subline.trim() || content.subline,
    cta: texts.cta.trim() || content.cta,
    city: texts.city.trim(),
    phone: texts.phone.trim(),
    accent: accent || content.accent,
    layout: layout || content.layout,
    surface: surface || content.surface,
    corners,
    imageIndex,
    customImage: customImage?.url || null,
    logo: logo?.url || null,
  };

  function changeBusiness(next: Business) { setUploadError(""); setBusiness(next); setImageIndex(0); setCustomImage(null); setAccent(null); setLayout(null); setSurface(null); }
  function setText(key: keyof Texts, value: string) { setTexts(prev => ({ ...prev, [key]: value })); }
  function readUpload(event: React.ChangeEvent<HTMLInputElement>, kind: "image" | "logo") {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const allowed = kind === "logo" ? ["image/png", "image/webp", "image/jpeg", "image/svg+xml"] : ["image/png", "image/webp", "image/jpeg"];
    if (!allowed.includes(file.type)) return setUploadError(kind === "logo" ? "لوگو باید PNG، SVG، WebP یا JPG باشد." : "عکس باید JPG، PNG یا WebP باشد.");
    if (file.size > MAX_UPLOAD) return setUploadError("حجم فایل باید کمتر از ۶ مگابایت باشد.");
    setUploadError("");
    const item = { url: URL.createObjectURL(file), name: file.name };
    if (kind === "logo") setLogo(item); else setCustomImage(item);
  }
  function reset() { setTexts(emptyTexts); setAccent(null); setLayout(null); setSurface(null); setCorners("soft"); setImageIndex(0); setCustomImage(null); setLogo(null); setUploadError(""); }
  /** The current settings as a shareable URL (uploads stay in the browser and are never part of it). */
  function settingsUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    const entries: [string, string][] = [["business", business], ["name", texts.brand], ["headline", texts.headline], ["subline", texts.subline], ["cta", texts.cta], ["city", texts.city], ["phone", texts.phone], ["accent", accent || ""], ["layout", layout || ""], ["surface", surface || ""], ["corners", corners === "soft" ? "" : corners], ["img", imageIndex ? String(imageIndex) : ""]];
    for (const [key, value] of entries) if (value.trim()) url.searchParams.set(key, value.trim());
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
  const settingsKey = JSON.stringify([business, texts, accent, layout, surface, corners, imageIndex]);
  useEffect(() => {
    const id = window.setTimeout(() => {
      const url = settingsUrl();
      url.hash = window.location.hash;
      if (url.toString() !== window.location.href) window.history.replaceState(window.history.state, "", url);
    }, 400);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey]);
  const [orderLink, setOrderLink] = useState("");
  useEffect(() => { setOrderLink(settingsUrl().toString()); }, [settingsKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Signed-in users: keep this design in their account (one per business type), so it is never lost
  // and shows up in their panel and in the admin panel.
  const [savedAt, setSavedAt] = useState<"idle" | "saving" | "saved">("idle");
  const firstSave = useRef(true);
  const openedWith = useRef(settingsKey);
  const edited = useRef(false);
  useEffect(() => {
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
        await api.saveDesign({ business, brand: texts.brand.trim().slice(0, 60), settings });
        if (!cancelled) setSavedAt("saved");
      } catch { if (!cancelled) setSavedAt("idle"); }
    }, 1500);
    return () => { cancelled = true; window.clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey]);
  const sample = demoBySlug(business);

  return <StudioFrame step={step} onStep={go}>
    {step === "pick" && <section className="studio-page">
      <PickIntro />
      <TemplateGrid current={params.get("business") ? business : undefined} onPick={next => { if (next !== business) changeBusiness(next); go("edit"); }} />
    </section>}

    {step === "edit" && <section className="studio-page studio-edit">
      <header className="studio-title">
        <h1>اسم و رنگت را بگذار</h1>
        <p>سایت {sample?.name}. <span className="studio-tip-wide">هر چیزی را عوض کنی، همان لحظه در پیش‌نمایش می‌بینی.</span><span className="studio-tip-phone">اسمت را بنویس و یک رنگ بزن، بعد کمی پایین بیا تا سایتت را ببینی. برای دیدن بزرگ‌تر، «تمام‌صفحه» را بزن.</span></p>
      </header>

      <div className="studio-basics">
        <label className="studio-field"><span>اسم کسب‌وکارت</span>
          <input value={texts.brand} maxLength={30} placeholder={`مثلاً ${content.name}`} autoComplete="organization" enterKeyHint="done" onChange={e => setText("brand", e.target.value)} />
        </label>
        <div className="studio-field"><span id="studio-color">رنگ اصلی</span>
          <div className="studio-colors" role="group" aria-labelledby="studio-color">
            {accentPresets.map(color => <button key={color} type="button" aria-label={`رنگ ${color}`} aria-pressed={config.accent === color} style={{ background: color }} onClick={() => setAccent(color)} />)}
            <label className="studio-color-input"><input type="color" value={config.accent} onChange={e => setAccent(e.target.value)} /><span>رنگ دیگر</span></label>
          </div>
        </div>
        <div className="studio-field"><span id="studio-photo">عکس</span>
          <div className="studio-images" role="group" aria-labelledby="studio-photo">
            {content.images.map((img, i) => <button key={img.src} type="button" aria-label={img.label} aria-pressed={!customImage && imageIndex === i} onClick={() => { setCustomImage(null); setImageIndex(i); setUploadError(""); }} style={{ backgroundImage: `url("${img.src.replace(".webp", "-thumb.webp")}")` }} />)}
            <label className={customImage ? "studio-upload-tile active" : "studio-upload-tile"}><ImagePlus size={18} aria-hidden="true" /><span>{customImage ? "عکس تو" : "عکس خودم"}</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => readUpload(e, "image")} /></label>
          </div>
        </div>
        {uploadError && <p className="studio-error" role="alert">{uploadError}</p>}
      </div>

      <section className={place === "view" ? "studio-preview is-full" : "studio-preview"} aria-label="پیش‌نمایش سایت">
        <div className="studio-toolbar">
          <strong>پیش‌نمایش</strong>
          <div className="studio-tools studio-devices">
            <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}><Monitor size={17} aria-hidden="true" />کامپیوتر</button>
            <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}><Smartphone size={17} aria-hidden="true" />موبایل</button>
          </div>
          <div className="studio-tools studio-full-toggle">
            {place === "view"
              ? <button type="button" onClick={closeView}><X size={17} aria-hidden="true" />بستن</button>
              : <button type="button" onClick={() => go("view")}><Maximize2 size={16} aria-hidden="true" />تمام‌صفحه</button>}
          </div>
        </div>
        <ProtectedStage brand={config.brand} device={device}><SitePreview config={config} /></ProtectedStage>
      </section>

      <details className="studio-more">
        <summary>تنظیمات بیشتر <small>لوگو، متن‌ها و چیدمان؛ اختیاری</small></summary>
        <div className="studio-field"><span>لوگو</span>
          <div className="studio-logo-row">
            <label className="studio-upload"><Upload size={18} aria-hidden="true" /><span>{logo ? logo.name : "انتخاب فایل لوگو"}</span><input type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" onChange={e => readUpload(e, "logo")} /></label>
            {logo && <button type="button" className="studio-icon-btn" onClick={() => setLogo(null)} aria-label="حذف لوگو"><X size={16} /></button>}
          </div>
        </div>
        {uploadError && <p className="studio-error" role="alert">{uploadError}</p>}
        {textFields.map(field => {
          const placeholder = field.key === "city" ? "مثلاً تهران" : field.key === "phone" ? "مثلاً ۰۲۱-۱۲۳۴۵۶۷۸" : content[field.key];
          return <label className="studio-field" key={field.key}><span>{field.label}</span>
            {field.multiline ? <textarea rows={3} value={texts[field.key]} maxLength={field.max} placeholder={placeholder} onChange={e => setText(field.key, e.target.value)} /> : <input value={texts[field.key]} maxLength={field.max} placeholder={placeholder} onChange={e => setText(field.key, e.target.value)} />}
          </label>;
        })}
        <Choice label="چیدمان بالای صفحه" options={layoutLabels} value={config.layout} onChange={setLayout} />
        <Choice label="زمینه" options={surfaceLabels} value={config.surface} onChange={setSurface} />
        <Choice label="گوشه‌ها" options={cornerLabels} value={corners} onChange={setCorners} />
        <div className="studio-more-foot">
          <button type="button" onClick={copyLink}>{copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}{copied ? "کپی شد" : "کپی لینک طرح"}</button>
          <button type="button" onClick={reset}><RotateCcw size={15} aria-hidden="true" />از اول</button>
        </div>
      </details>

      <div className="studio-next">
        <button type="button" className="studio-main" onClick={() => go("order")}>پسندیدم، ادامه <ArrowLeft size={18} aria-hidden="true" /></button>
        <a href={demoSite(business)} target="_blank" className="studio-alt">نمونه‌ی کامل <ExternalLink size={16} aria-hidden="true" /></a>
        {savedAt !== "idle" && <span className="studio-saved" role="status">{savedAt === "saving" ? "در حال ذخیره…" : <><Check size={14} aria-hidden="true" /> در حسابت ذخیره شد</>}</span>}
      </div>
    </section>}

    {/* Stays mounted, so notes and choices survive going back to change the look. */}
    <div hidden={step !== "order"}><DemoOrder config={config} hasLogo={Boolean(logo)} hasImage={Boolean(customImage)} settings={orderLink} onEdit={() => go("edit")} onAnother={() => go("pick")} /></div>
  </StudioFrame>;
}

/** One choice out of a few named options. */
function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: Record<T, string>; value: T; onChange: (value: T) => void }) {
  return <div className="studio-field"><span>{label}</span>
    <div className="studio-seg" role="group" aria-label={label}>{(Object.keys(options) as T[]).map(key => <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{options[key]}</button>)}</div>
  </div>;
}
