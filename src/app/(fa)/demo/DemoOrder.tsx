"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, LayoutDashboard, Mail, MessageCircle, Pencil, Send } from "lucide-react";
import { getBackend } from "@/lib/panel/backend";
import type { Profile } from "@/lib/panel/types";
import { site } from "@/lib/site";
import { businesses, cornerLabels, layoutLabels, surfaceLabels, type Business } from "./demoContent";
import type { PreviewConfig } from "./SitePreview";
import "./demo-order.css";

/* All visible strings live here so the section can be translated in one place. */
const t = {
  label: "سفارش طرح",
  title: "همین طرح را برایم بساز",
  lead: "اندازهٔ پروژه را انتخاب کن و ثبت بزن؛ بقیهٔ جزئیات را بعد از تماس با هم مشخص می‌کنیم.",
  yourDesign: "طرح تو",
  edit: "ویرایش طرح",
  size: "اندازهٔ پروژه",
  featuresHint: "امکانات لازم (اختیاری)",
  notes: "توضیح کوتاه",
  notesPlaceholder: "مثلاً سایت نمونه‌ای که دوست داری، یا امکاناتی که در لیست نبود.",
  submit: "ثبت سفارش",
  submitting: "در حال ثبت…",
  sendWhatsapp: "یا ارسال در واتساپ",
  sendEmail: "ارسال با ایمیل",
  doneTitle: "سفارشت ثبت شد",
  doneText: "طرح و تنظیماتت در حسابت ذخیره شد. ظرف ۲۴ ساعت برای قیمت و زمان تماس می‌گیرم؛ وضعیت را در پنل ببین.",
  doneLink: "رفتن به پنل سفارش‌ها",
  sentTitle: "پیام آماده شد",
  sentText: "اگر پنجرهٔ واتساپ یا ایمیل باز شد، دکمهٔ ارسال را آنجا بزن تا درخواستت برسد.",
};

const packages = [
  { id: "landing", title: "صفحهٔ معرفی", text: "یک صفحهٔ کامل مثل همین دمو، با فرم تماس و نقشه. از ۴۰ میلیون تومان.", tag: "شروع سریع" },
  { id: "business", title: "سایت کامل کسب‌وکار", text: "چند صفحه: خدمات، درباره، گالری، تماس و پنل ویرایش محتوا. از ۸۰ میلیون تومان.", tag: "پیشنهادی" },
  { id: "platform", title: "سایت + سیستم آنلاین", text: "رزرو، نوبت‌دهی یا فروشگاه با پرداخت آنلاین و پنل مدیریت. از ۱۲۰ میلیون تومان.", tag: "کامل‌ترین" },
] as const;

const featureSets: Record<Business, string[]> = {
  restaurant: ["منوی آنلاین با عکس", "رزرو میز", "سفارش آنلاین غذا", "گالری فضا", "نقشه و مسیر", "باشگاه مشتریان"],
  clinic: ["نوبت‌دهی آنلاین", "معرفی پزشکان", "یادآور پیامکی", "پروندهٔ بیمار", "مقالات سلامت", "پرداخت آنلاین"],
  shop: ["سبد خرید و پرداخت", "مدیریت موجودی", "کد تخفیف", "پیگیری سفارش", "حساب کاربری", "اتصال به اینستاگرام"],
  realestate: ["جست‌وجوی پیشرفته فایل", "ثبت ملک توسط مالک", "نقشهٔ فایل‌ها", "معرفی مشاوران", "درخواست بازدید", "پنل مشاور"],
  hotel: ["رزرو آنلاین اتاق", "تقویم ظرفیت", "پرداخت آنلاین", "گالری و تور مجازی", "نظرات مسافران", "چندزبانه"],
  fitness: ["ثبت‌نام در پلن‌ها", "پرداخت اشتراک", "پنل شاگرد", "برنامهٔ تمرین آنلاین", "رزرو جلسه", "وبلاگ و ویدیو"],
  beauty: ["نوبت‌دهی آنلاین", "منوی خدمات و قیمت", "انتخاب متخصص", "کارت هدیه", "یادآور پیامکی", "پرداخت بیعانه"],
  law: ["فرم درخواست مشاوره", "تعیین وقت آنلاین", "معرفی وکلا", "مقالات حقوقی", "برآورد هزینه", "پرداخت آنلاین مشاوره"],
  interior: ["گالری پروژه‌ها", "برآورد هزینه", "تست سبک", "فرم درخواست بازدید", "معرفی متریال", "وبلاگ طراحی"],
  education: ["کاتالوگ دوره‌ها", "تعیین سطح آنلاین", "ثبت‌نام و پرداخت قسطی", "برنامهٔ کلاس", "پنل زبان‌آموز", "کلاس آنلاین"],
};
const commonFeatures = ["چندزبانه", "سئو و سرعت", "چت‌بات هوش مصنوعی"];
/** The panel's project type for each business on the "website + online system" package. */
const platformType: Partial<Record<Business, string>> = { shop: "فروشگاه آنلاین", realestate: "وب‌اپلیکیشن یا پنل اختصاصی", education: "وب‌اپلیکیشن یا پنل اختصاصی" };

type Props = { config: PreviewConfig; tech: string[]; hasLogo: boolean; hasImage: boolean; /** Shareable link to this design. */ settings?: string };

export default function DemoOrder({ config, tech, hasLogo, hasImage, settings }: Props) {
  const content = businesses[config.business];
  const [pkg, setPkg] = useState<(typeof packages)[number]["id"]>("business");
  const [features, setFeatures] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<"panel" | "message" | null>(null);

  // Features belong to one business: start over when the business changes.
  useEffect(() => { setFeatures([]); setDone(null); }, [config.business]);
  useEffect(() => {
    let alive = true;
    void getBackend().then(api => api.getProfile()).then(p => { if (alive) setProfile(p); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const allFeatures = [...featureSets[config.business], ...commonFeatures];
  const chosen = features.filter(f => allFeatures.includes(f));
  const pkgTitle = packages.find(p => p.id === pkg)?.title ?? "";

  const designLines = useMemo(() => [
    `• کسب‌وکار: ${content.label} — ${config.brand}`,
    `• پکیج: ${pkgTitle}`,
    chosen.length ? `• امکانات: ${chosen.join("، ")}` : "",
    notes.trim() ? `• توضیح: ${notes.trim()}` : "",
    "",
    "تنظیمات دمو:",
    `تیتر: ${config.headline}`,
    `رنگ: ${config.accent} • چیدمان: ${layoutLabels[config.layout]} • زمینه: ${surfaceLabels[config.surface]} • گوشه‌ها: ${cornerLabels[config.corners]}`,
    config.city ? `شهر: ${config.city}` : "",
    tech.length ? `فناوری ترجیحی: ${tech.join("، ")}` : "",
    hasLogo || hasImage ? `فایل‌های من: ${[hasLogo && "لوگو", hasImage && "عکس"].filter(Boolean).join(" و ")} (بعداً می‌فرستم)` : "",
    settings ? `لینک طرح: ${settings}` : "",
  ].filter((line, i, all) => line !== "" || all[i - 1] !== ""), [content, config, pkgTitle, chosen, notes, tech, hasLogo, hasImage, settings]);

  function toggle(item: string) { setFeatures(prev => prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]); }

  /** Saves the order straight into the customer's panel: no extra form. */
  async function submit() {
    if (!profile) return send("whatsapp");
    setBusy(true); setError("");
    try {
      const api = await getBackend();
      await api.createOrder({
        title: (config.brand ? `${content.label}: ${config.brand}` : content.label).slice(0, 120),
        project_type: pkg === "platform" ? platformType[config.business] ?? "سایت رزرو یا نوبت‌دهی" : "سایت معرفی کسب‌وکار",
        package: pkgTitle,
        features: chosen,
        budget: "پس از بررسی مشخص شود",
        timeline: "با هم تعیین کنیم",
        details: designLines.join("\n").slice(0, 4000),
        contact_method: profile.phone ? "تماس تلفنی" : "پیام در همین پنل",
      });
      setDone("panel");
    } catch (err) { setError(err instanceof Error ? err.message : "ثبت نشد؛ دوباره امتحان کن یا از واتساپ بفرست."); }
    setBusy(false);
  }
  function send(kind: "whatsapp" | "email") {
    const who = profile ? [profile.full_name, profile.phone || profile.email].filter(Boolean).join(" · ") : "";
    const message = ["سلام، این طرح را در دموساز ساختم و می‌خواهم سفارش بدهم.", "", ...designLines, ...(who ? ["", `از طرف: ${who}`] : [])].join("\n");
    if (kind === "whatsapp") {
      const url = new URL(site.whatsapp);
      url.searchParams.set("text", message);
      window.open(url.toString(), "_blank", "noopener,noreferrer");
    } else {
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`سفارش طرح ${content.label}: ${config.brand}`)}&body=${encodeURIComponent(message)}`;
    }
    setDone("message");
  }

  return <section className="order" id="request" aria-labelledby="order-title">
    <div className="order-wrap">
      <header className="order-head">
        <span className="order-label">{t.label}</span>
        <h2 id="order-title">{t.title}</h2>
        <p>{t.lead}</p>
      </header>

      <div className="order-grid">
        <aside className="order-summary" aria-label={t.yourDesign}>
          <div className="order-swatch" style={{ background: `linear-gradient(135deg, ${config.accent}, color-mix(in srgb, ${config.accent} 40%, #0d1628))` }}>
            <span>{content.label}</span>
            <strong>{config.brand}</strong>
            <small>{config.headline}</small>
          </div>
          <dl>
            <div><dt>رنگ برند</dt><dd><i style={{ background: config.accent }} />{config.accent}</dd></div>
            <div><dt>چیدمان</dt><dd>{layoutLabels[config.layout]}</dd></div>
            <div><dt>زمینه</dt><dd>{surfaceLabels[config.surface]}</dd></div>
            <div><dt>گوشه‌ها</dt><dd>{cornerLabels[config.corners]}</dd></div>
            {config.city && <div><dt>شهر</dt><dd>{config.city}</dd></div>}
            {(hasLogo || hasImage) && <div><dt>فایل‌های تو</dt><dd>{[hasLogo && "لوگو", hasImage && "عکس"].filter(Boolean).join(" و ")}</dd></div>}
          </dl>
          <a href="#preview" className="order-edit"><Pencil size={14} /> {t.edit}</a>
        </aside>

        <div className="order-form">
          {done ? <div className="order-done" role="status"><Send size={18} /><div>
            <strong>{done === "panel" ? t.doneTitle : t.sentTitle}</strong>
            <p>{done === "panel" ? t.doneText : t.sentText}</p>
            {done === "panel" && <Link prefetch={false} href="/account/" className="order-primary order-done-link"><LayoutDashboard size={17} /> {t.doneLink}</Link>}
          </div></div> : <div className="order-panel">
            <span className="order-field-label">{t.size}</span>
            <div className="order-packages" role="radiogroup" aria-label={t.size}>
              {packages.map(p => <label key={p.id} className={pkg === p.id ? "selected" : ""}>
                <input type="radio" name="package" checked={pkg === p.id} onChange={() => setPkg(p.id)} />
                <span className="order-tag">{p.tag}</span>
                <strong>{p.title}</strong>
                <p>{p.text}</p>
                <CheckCircle2 className="order-check" size={20} />
              </label>)}
            </div>
            <details className="order-more">
              <summary>{t.featuresHint} و {t.notes}</summary>
              <div className="order-chips order-features">{allFeatures.map(f => <button key={f} type="button" aria-pressed={chosen.includes(f)} className={chosen.includes(f) ? "on" : ""} onClick={() => toggle(f)}>{chosen.includes(f) && <Check size={14} />}{f}</button>)}</div>
              <label className="order-field"><span className="order-field-label">{t.notes} <small>اختیاری</small></span><textarea rows={3} maxLength={600} value={notes} onChange={e => setNotes(e.target.value)} placeholder={t.notesPlaceholder} /></label>
            </details>
            {error && <p className="order-error" role="alert">{error}</p>}
            <div className="order-actions">
              <button type="button" className="order-primary order-send" onClick={() => void submit()} disabled={busy}><CheckCircle2 size={18} /> {busy ? t.submitting : t.submit}</button>
              <button type="button" className="order-ghost" onClick={() => send("whatsapp")}><MessageCircle size={18} /> {t.sendWhatsapp}</button>
              <button type="button" className="order-ghost" onClick={() => send("email")}><Mail size={16} /> {t.sendEmail}</button>
            </div>
          </div>}
        </div>
      </div>
    </div>
  </section>;
}
