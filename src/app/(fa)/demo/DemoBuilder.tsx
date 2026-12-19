"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowUp, ArrowUpLeft, Check, Copy, ImagePlus, LayoutTemplate, Monitor, Palette, RotateCcw, Smartphone, Sparkles, Type, Upload, Wrench, X } from "lucide-react";
import SitePreview, { type PreviewConfig } from "./SitePreview";
import ProtectedStage from "./ProtectedStage";
import TechPreferencePicker from "./TechPreferencePicker";
import DemoOrder from "./DemoOrder";
import { requestedTechOptions } from "@/lib/tech";
import { getBackend } from "@/lib/panel/backend";
import { accentPresets, businesses, businessOrder, cornerLabels, layoutLabels, surfaceLabels, type Business, type Corners, type HeroLayout, type Surface } from "./demoContent";
import "./studio.css";

type Tab = "template" | "brand" | "text" | "tech";
const tabs: { id: Tab; label: string; icon: typeof Palette }[] = [
  { id: "template", label: "قالب", icon: LayoutTemplate },
  { id: "brand", label: "برند و رنگ", icon: Palette },
  { id: "text", label: "متن‌ها", icon: Type },
  { id: "tech", label: "فناوری", icon: Wrench },
];

const hex = /^#[0-9a-f]{6}$/i;
const pick = <T extends string>(value: string | null, options: readonly T[], fallback: T): T => options.includes(value as T) ? value as T : fallback;
const clip = (value: string | null, max: number) => (value || "").slice(0, max);
const MAX_UPLOAD = 6 * 1024 * 1024;

type Texts = { brand: string; headline: string; subline: string; cta: string; city: string; phone: string };
const emptyTexts: Texts = { brand: "", headline: "", subline: "", cta: "", city: "", phone: "" };
const textFields: { key: keyof Texts; label: string; max: number; multiline?: boolean }[] = [
  { key: "brand", label: "نام کسب‌وکار", max: 30 },
  { key: "headline", label: "تیتر اصلی", max: 60 },
  { key: "subline", label: "توضیح زیر تیتر", max: 160, multiline: true },
  { key: "cta", label: "متن دکمهٔ اصلی", max: 24 },
  { key: "city", label: "شهر یا محله", max: 30 },
  { key: "phone", label: "شمارهٔ تماس نمایشی", max: 20 },
];

export default function DemoBuilder() {
  const params = useSearchParams();
  const [business, setBusiness] = useState<Business>(() => pick(params.get("business"), businessOrder, "restaurant"));
  const content = businesses[business];
  const [texts, setTexts] = useState<Texts>(() => ({ brand: clip(params.get("name"), 30), headline: clip(params.get("headline"), 60), subline: clip(params.get("subline"), 160), cta: clip(params.get("cta"), 24), city: clip(params.get("city"), 30), phone: clip(params.get("phone"), 20) }));
  const [accent, setAccent] = useState<string | null>(() => { const value = params.get("accent"); return value && hex.test(value) ? value : null; });
  const [layout, setLayout] = useState<HeroLayout | null>(() => { const v = params.get("layout"); return v && v in layoutLabels ? v as HeroLayout : null; });
  const [surface, setSurface] = useState<Surface | null>(() => { const v = params.get("surface"); return v && v in surfaceLabels ? v as Surface : null; });
  const [corners, setCorners] = useState<Corners>(() => pick(params.get("corners"), ["sharp", "soft", "round"] as const, "soft"));
  const [imageIndex, setImageIndex] = useState(() => Math.min(2, Math.max(0, Number(params.get("img")) || 0)));
  const [customImage, setCustomImage] = useState<{ url: string; name: string } | null>(null);
  const [logo, setLogo] = useState<{ url: string; name: string } | null>(null);
  const [selectedTech, setSelectedTech] = useState<string[]>(() => (params.get("tech") || "").split(",").filter(item => requestedTechOptions.some(option => option === item)));
  const [uploadError, setUploadError] = useState("");
  const [tab, setTab] = useState<Tab>("template");
  // The builder renders only in the browser (it reads the URL), so the first render can already pick the
  // phone frame on small screens instead of switching after mount (that switch was a layout shift).
  const [device, setDevice] = useState<"desktop" | "mobile">(() => typeof window !== "undefined" && window.matchMedia("(max-width: 700px)").matches ? "mobile" : "desktop");
  const [copied, setCopied] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const previewRef = useRef<HTMLElement>(null);
  const previewVisible = useRef(true);
  const mounted = useRef(false);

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
  function reset() { setTexts(emptyTexts); setAccent(null); setLayout(null); setSurface(null); setCorners("soft"); setImageIndex(0); setCustomImage(null); setLogo(null); setSelectedTech([]); setUploadError(""); }
  /** The current settings as a shareable URL (uploads stay in the browser and are never part of it). */
  function settingsUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    const entries: [string, string][] = [["business", business], ["name", texts.brand], ["headline", texts.headline], ["subline", texts.subline], ["cta", texts.cta], ["city", texts.city], ["phone", texts.phone], ["accent", accent || ""], ["layout", layout || ""], ["surface", surface || ""], ["corners", corners === "soft" ? "" : corners], ["img", imageIndex ? String(imageIndex) : ""], ["tech", selectedTech.join(",")]];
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
  const settingsKey = JSON.stringify([business, texts, accent, layout, surface, corners, imageIndex, selectedTech]);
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
  useEffect(() => {
    if (firstSave.current && !window.location.search) { firstSave.current = false; return; }
    firstSave.current = false;
    let cancelled = false;
    const id = window.setTimeout(async () => {
      try {
        const api = await getBackend();
        if (cancelled || !(await api.getProfile())) return;
        setSavedAt("saving");
        await api.saveDesign({ business, brand: texts.brand.trim().slice(0, 60), settings: Object.fromEntries(settingsUrl().searchParams) });
        if (!cancelled) setSavedAt("saved");
      } catch { if (!cancelled) setSavedAt("idle"); }
    }, 1500);
    return () => { cancelled = true; window.clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey]);
  // On narrow screens the preview sits above the controls: after a change made out of its view, offer a jump back to it.
  useEffect(() => {
    const el = previewRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => { previewVisible.current = e.isIntersecting; if (e.isIntersecting) setShowJump(false); }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    if (window.matchMedia("(max-width: 1000px)").matches && !previewVisible.current) setShowJump(true);
  }, [settingsKey, customImage, logo]);
  function jumpToPreview() {
    setShowJump(false);
    previewRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    (previewRef.current?.querySelector(".ps-scroll") as HTMLElement | null)?.focus({ preventScroll: true });
  }
  /** Business types behave as one radio group: arrows move the choice, Tab leaves the group. */
  function onBizKey(event: React.KeyboardEvent<HTMLButtonElement>) {
    const i = businessOrder.indexOf(business);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = ["ArrowDown", rtl ? "ArrowLeft" : "ArrowRight"], back = ["ArrowUp", rtl ? "ArrowRight" : "ArrowLeft"];
    let next = i;
    if (forward.includes(event.key)) next = (i + 1) % businessOrder.length;
    else if (back.includes(event.key)) next = (i - 1 + businessOrder.length) % businessOrder.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = businessOrder.length - 1;
    else return;
    event.preventDefault();
    changeBusiness(businessOrder[next]);
    (event.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
  }

  return <main className="studio builder-page">
    <header className="studio-header"><div className="studio-header-inner">
      <Link prefetch={false} href="/" className="studio-back"><ArrowLeft size={17} /> بازگشت به سایت</Link>
      <span className="studio-label">استودیوی دموی زنده</span>
      <a href="#request" className="studio-header-cta">سفارش طرح <ArrowUpLeft size={16} /></a>
    </div></header>

    <section className="studio-intro">
      <span className="studio-kicker"><Sparkles size={15} /> قبل از سفارش، سایتت را ببین</span>
      <h1>سایت کسب‌وکارت را <em>زنده طراحی کن.</em></h1>
      <p>قالب را انتخاب کن، اسم، لوگو، رنگ، عکس و متن‌ها را عوض کن و نتیجه را همان لحظه روی یک سایت کامل ببین. وقتی پسندیدی، همین تنظیمات را برای ساخت نسخهٔ واقعی بفرست.</p>
    </section>

    <div className="studio-grid">
      <aside className="studio-panel" aria-label="تنظیمات دمو">
        <div className="studio-tabs" role="tablist">{tabs.map(item => { const Icon = item.icon; return <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} className={tab === item.id ? "active" : ""} onClick={() => { setTab(item.id); setUploadError(""); }}><Icon size={16} />{item.label}</button>; })}</div>

        {tab === "template" && <div className="studio-group" role="tabpanel">
          <h2 id="studio-biz-title">نوع کسب‌وکار</h2>
          <div className="studio-biz" role="radiogroup" aria-labelledby="studio-biz-title">{businessOrder.map(key => { const b = businesses[key]; const Icon = b.icon; const on = business === key; return <button key={key} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} className={on ? "active" : ""} onKeyDown={onBizKey} onClick={() => changeBusiness(key)}><Icon size={18} aria-hidden="true" /><span>{b.label}</span>{on && <Check size={14} aria-hidden="true" />}</button>; })}</div>
          <h2>عکس اصلی</h2>
          <div className="studio-images">
            {content.images.map((img, i) => <button key={img.src} type="button" aria-pressed={!customImage && imageIndex === i} className={!customImage && imageIndex === i ? "active" : ""} onClick={() => { setCustomImage(null); setImageIndex(i); setUploadError(""); }} style={{ backgroundImage: `url("${img.src.replace(".webp", "-thumb.webp")}")` }}><span>{img.label}</span></button>)}
            <label className={customImage ? "studio-upload-tile active" : "studio-upload-tile"}><ImagePlus size={18} /><span>{customImage ? "عکس شما" : "عکس خودت"}</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => readUpload(e, "image")} /></label>
          </div>
          <h2>چیدمان صفحهٔ اول</h2>
          <div className="studio-seg">{(Object.keys(layoutLabels) as HeroLayout[]).map(key => <button key={key} type="button" aria-pressed={config.layout === key} className={config.layout === key ? "active" : ""} onClick={() => setLayout(key)}>{layoutLabels[key]}</button>)}</div>
        </div>}

        {tab === "brand" && <div className="studio-group" role="tabpanel">
          <h2>لوگو</h2>
          <div className="studio-logo-row">
            <label className="studio-upload"><Upload size={18} /><span>{logo ? logo.name : "آپلود لوگو (PNG یا SVG)"}</span><input type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" onChange={e => readUpload(e, "logo")} /></label>
            {logo && <button type="button" className="studio-icon-btn" onClick={() => setLogo(null)} aria-label="حذف لوگو"><X size={16} /></button>}
          </div>
          <p className="studio-hint">بدون لوگو، یک نشانهٔ ساده با رنگ برند نمایش داده می‌شود.</p>
          <h2>رنگ برند</h2>
          <div className="studio-colors">
            {accentPresets.map(color => <button key={color} type="button" aria-label={`رنگ ${color}`} aria-pressed={config.accent === color} className={config.accent === color ? "active" : ""} style={{ background: color }} onClick={() => setAccent(color)} />)}
            <label className="studio-color-input" title="رنگ دلخواه"><input type="color" value={config.accent} onChange={e => setAccent(e.target.value)} /><span>دلخواه</span></label>
          </div>
          <h2>زمینهٔ سایت</h2>
          <div className="studio-seg">{(Object.keys(surfaceLabels) as Surface[]).map(key => <button key={key} type="button" aria-pressed={config.surface === key} className={config.surface === key ? `active surf-${key}` : `surf-${key}`} onClick={() => setSurface(key)}><i />{surfaceLabels[key]}</button>)}</div>
          <h2>گوشه‌ها</h2>
          <div className="studio-seg">{(Object.keys(cornerLabels) as Corners[]).map(key => <button key={key} type="button" aria-pressed={corners === key} className={corners === key ? `active corner-${key}` : `corner-${key}`} onClick={() => setCorners(key)}><i />{cornerLabels[key]}</button>)}</div>
        </div>}

        {tab === "text" && <div className="studio-group studio-fields" role="tabpanel">
          {textFields.map(field => {
            const placeholder = field.key === "brand" ? content.name : field.key === "headline" ? content.headline : field.key === "subline" ? content.subline : field.key === "cta" ? content.cta : field.key === "city" ? "مثلاً تهران" : "مثلاً ۰۲۱-۱۲۳۴۵۶۷۸";
            return <label key={field.key}><span>{field.label}<small>{texts[field.key].length}/{field.max}</small></span>
              {field.multiline ? <textarea rows={3} value={texts[field.key]} maxLength={field.max} placeholder={placeholder} onChange={e => setText(field.key, e.target.value)} /> : <input value={texts[field.key]} maxLength={field.max} placeholder={placeholder} onChange={e => setText(field.key, e.target.value)} />}
            </label>;
          })}
        </div>}

        {tab === "tech" && <div className="studio-group" role="tabpanel"><TechPreferencePicker selected={selectedTech} onChange={setSelectedTech} /></div>}

        {uploadError && <p className="studio-error" role="alert">{uploadError}</p>}
        <div className="studio-panel-foot">
          <button type="button" className="studio-reset" onClick={reset}><RotateCcw size={14} /> بازنشانی</button>
          <a href="#request" className="studio-order">این طرح را برایم بساز <ArrowUpLeft size={16} /></a>
        </div>
      </aside>

      <section ref={previewRef} className="studio-preview" id="preview" aria-label="پیش‌نمایش">
        <div className="studio-toolbar">
          <span className="studio-live"><i /> پیش‌نمایش زنده • {content.label}</span>
          <div className="studio-tools">
            <button type="button" className={device === "desktop" ? "active" : ""} aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}><Monitor size={17} aria-hidden="true" /><span>دسکتاپ</span></button>
            <button type="button" className={device === "mobile" ? "active" : ""} aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}><Smartphone size={17} aria-hidden="true" /><span>موبایل</span></button>
            <button type="button" className="studio-copy" onClick={copyLink}>{copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}<span>{copied ? "کپی شد" : "کپی لینک"}</span></button>
            {savedAt !== "idle" && <span className="studio-saved" role="status">{savedAt === "saving" ? "در حال ذخیره…" : <><Check size={14} aria-hidden="true" /> در حسابت ذخیره شد</>}</span>}
          </div>
        </div>
        <ProtectedStage brand={config.brand} device={device}><SitePreview config={config} /></ProtectedStage>
        <p className="studio-note">نسخهٔ نمایشی است و ذخیره یا چاپ نمی‌شود. عکس و لوگوی شما فقط در همین مرورگر می‌ماند.</p>
      </section>
    </div>

    {showJump && <button type="button" className="studio-jump" onClick={jumpToPreview}>نمایش پیش‌نمایش <ArrowUp size={16} aria-hidden="true" /></button>}
    <DemoOrder config={config} tech={selectedTech} hasLogo={Boolean(logo)} hasImage={Boolean(customImage)} settings={orderLink} />
    <footer className="studio-footer"><Link prefetch={false} href="/" style={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}>limestack.dev</Link><span>استودیوی دموی زندهٔ طراحی سایت</span></footer>
  </main>;
}
