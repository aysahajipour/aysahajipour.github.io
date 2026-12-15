"use client";

import { useMemo, useState } from "react";
import { ArrowUpLeft, Check, CheckCircle2, ClipboardCopy, LayoutDashboard, Mail, MessageCircle, Pencil, Send } from "lucide-react";
import { panelEnabled, saveOrderDraft } from "@/lib/panel/backend";
import type { OrderDraft } from "@/lib/panel/orderOptions";
import { site } from "@/lib/site";
import { businesses, cornerLabels, layoutLabels, surfaceLabels, type Business } from "./demoContent";
import type { PreviewConfig } from "./SitePreview";
import "./demo-order.css";

/* All visible strings live here so the section can be translated in one place. */
const t = {
  label: "سفارش طرح",
  title: "دموت را به پروژه تبدیل کن",
  lead: "سه قدم کوتاه: اندازهٔ پروژه، امکانات لازم و راه تماس. پیام آماده با همهٔ تنظیمات دمو برایت باز می‌شود؛ فقط ارسالش کن.",
  yourDesign: "طرح تو",
  edit: "ویرایش طرح",
  steps: ["اندازهٔ پروژه", "امکانات", "ارسال"],
  next: "مرحلهٔ بعد",
  back: "قبلی",
  featuresHint: "هر چه لازم داری را علامت بزن؛ بعداً هم قابل تغییر است.",
  notes: "توضیح یا نمونهٔ دلخواه",
  notesPlaceholder: "مثلاً سایت نمونه‌ای که دوست داری، یا امکاناتی که در لیست نبود.",
  budget: "بودجهٔ تقریبی",
  name: "نام شما",
  contact: "شماره موبایل یا ایمیل",
  method: "از کدام راه پیام بدهم؟",
  sendPanel: "ثبت در پنل و پیگیری سفارش",
  sendWhatsapp: "ارسال در واتساپ",
  sendEmail: "ارسال با ایمیل",
  copy: "کپی متن",
  copied: "کپی شد",
  doneTitle: "پیام آماده شد",
  doneText: "اگر پنجرهٔ واتساپ یا ایمیل باز شد، دکمهٔ ارسال را آنجا بزن تا درخواستت برسد. بعد از دریافت، برای هماهنگی جزئیات و برآورد زمان و هزینه با تو تماس می‌گیرم.",
  privacy: "با «ثبت در پنل» سفارش در حساب کاربری‌ات ذخیره می‌شود و وضعیتش را همان‌جا می‌بینی؛ با واتساپ یا ایمیل فقط در پیام تو ارسال می‌شود.",
  required: "این مورد لازم است",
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
const budgets = ["هنوز نمی‌دانم", "کمتر از ۴۰ میلیون", "۴۰ تا ۸۰ میلیون", "۸۰ تا ۱۲۰ میلیون", "بیش از ۱۲۰ میلیون"];
const methods = [
  { id: "whatsapp", label: "واتساپ" },
  { id: "call", label: "تماس تلفنی" },
  { id: "telegram", label: "تلگرام" },
  { id: "email", label: "ایمیل" },
] as const;

type Props = { config: PreviewConfig; tech: string[]; hasLogo: boolean; hasImage: boolean };

export default function DemoOrder({ config, tech, hasLogo, hasImage }: Props) {
  const content = businesses[config.business];
  const [step, setStep] = useState(0);
  const [pkg, setPkg] = useState<(typeof packages)[number]["id"]>("business");
  const [features, setFeatures] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [budget, setBudget] = useState(budgets[0]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [method, setMethod] = useState<(typeof methods)[number]["id"]>("whatsapp");
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  const allFeatures = [...featureSets[config.business], ...commonFeatures];
  const valid = name.trim().length >= 2 && contact.trim().length >= 5;

  const message = useMemo(() => [
    "سلام، این طرح را در دموساز ساختم و می‌خواهم سفارش بدهم.",
    "",
    `• کسب‌وکار: ${content.label} — ${config.brand}`,
    `• پکیج: ${packages.find(p => p.id === pkg)?.title}`,
    features.length ? `• امکانات: ${features.join("، ")}` : "",
    `• بودجه: ${budget}`,
    notes.trim() ? `• توضیح: ${notes.trim()}` : "",
    "",
    "تنظیمات دمو:",
    `تیتر: ${config.headline}`,
    `رنگ: ${config.accent} • چیدمان: ${layoutLabels[config.layout]} • زمینه: ${surfaceLabels[config.surface]} • گوشه‌ها: ${cornerLabels[config.corners]}`,
    config.city ? `شهر: ${config.city}` : "",
    tech.length ? `فناوری ترجیحی: ${tech.join("، ")}` : "",
    hasLogo || hasImage ? `فایل‌های من: ${[hasLogo && "لوگو", hasImage && "عکس"].filter(Boolean).join(" و ")} (بعداً می‌فرستم)` : "",
    "",
    `نام: ${name.trim()}`,
    `تماس: ${contact.trim()} (ترجیح: ${methods.find(m => m.id === method)?.label})`,
  ].filter((line, i, all) => line !== "" || all[i - 1] !== "").join("\n"), [content, config, pkg, features, budget, notes, tech, hasLogo, hasImage, name, contact, method]);

  function toggle(item: string) { setFeatures(prev => prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]); }
  function send(kind: "whatsapp" | "email") {
    setTouched(true);
    if (!valid) return;
    if (kind === "whatsapp") {
      const url = new URL(site.whatsapp);
      url.searchParams.set("text", message);
      window.open(url.toString(), "_blank", "noopener,noreferrer");
    } else {
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`سفارش طرح ${content.label}: ${config.brand}`)}&body=${encodeURIComponent(message)}`;
    }
    setDone(true);
  }
  /** Hands the design to the customer panel, where the order is saved and tracked. */
  function sendToPanel() {
    const draft: OrderDraft = {
      title: config.brand ? `${content.label}: ${config.brand}` : content.label,
      project_type: pkg === "platform" ? "سایت رزرو یا نوبت‌دهی" : "سایت معرفی کسب‌وکار",
      package: packages.find(p => p.id === pkg)?.title,
      features,
      budget: budget === budgets[0] ? "پس از بررسی مشخص شود" : `${budget} تومان`,
      details: message.split("\n").filter(line => !line.startsWith("نام:") && !line.startsWith("تماس:")).slice(2).join("\n").trim(),
    };
    saveOrderDraft(draft);
    window.location.href = panelEnabled ? "/account/#new" : "/#project-brief";
  }
  async function copy() {
    try { await navigator.clipboard.writeText(message); setCopied(true); window.setTimeout(() => setCopied(false), 2200); } catch { /* clipboard unavailable */ }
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
          <ol className="order-steps">{t.steps.map((label, i) => <li key={label} className={i === step ? "active" : i < step ? "done" : ""}><button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}><b>{i < step ? <Check size={13} /> : i + 1}</b>{label}</button></li>)}</ol>

          {step === 0 && <div className="order-panel">
            <div className="order-packages" role="radiogroup" aria-label={t.steps[0]}>
              {packages.map(p => <label key={p.id} className={pkg === p.id ? "selected" : ""}>
                <input type="radio" name="package" checked={pkg === p.id} onChange={() => setPkg(p.id)} />
                <span className="order-tag">{p.tag}</span>
                <strong>{p.title}</strong>
                <p>{p.text}</p>
                <CheckCircle2 className="order-check" size={20} />
              </label>)}
            </div>
            <div className="order-row"><span className="order-field-label">{t.budget}</span>
              <div className="order-chips">{budgets.map(b => <button key={b} type="button" aria-pressed={budget === b} className={budget === b ? "on" : ""} onClick={() => setBudget(b)}>{b}</button>)}</div>
            </div>
            <div className="order-nav"><span /><button type="button" className="order-primary" onClick={() => setStep(1)}>{t.next} <ArrowUpLeft size={16} /></button></div>
          </div>}

          {step === 1 && <div className="order-panel">
            <p className="order-hint">{t.featuresHint}</p>
            <div className="order-chips order-features">{allFeatures.map(f => <button key={f} type="button" aria-pressed={features.includes(f)} className={features.includes(f) ? "on" : ""} onClick={() => toggle(f)}>{features.includes(f) && <Check size={14} />}{f}</button>)}</div>
            <label className="order-field"><span className="order-field-label">{t.notes} <small>اختیاری</small></span><textarea rows={3} maxLength={600} value={notes} onChange={e => setNotes(e.target.value)} placeholder={t.notesPlaceholder} /></label>
            <div className="order-nav"><button type="button" className="order-ghost" onClick={() => setStep(0)}>{t.back}</button><button type="button" className="order-primary" onClick={() => setStep(2)}>{t.next} <ArrowUpLeft size={16} /></button></div>
          </div>}

          {step === 2 && <div className="order-panel">
            <div className="order-two">
              <label className="order-field"><span className="order-field-label">{t.name} *</span><input value={name} maxLength={60} autoComplete="name" onChange={e => setName(e.target.value)} aria-invalid={touched && name.trim().length < 2} />{touched && name.trim().length < 2 && <em>{t.required}</em>}</label>
              <label className="order-field"><span className="order-field-label">{t.contact} *</span><input value={contact} maxLength={80} dir="ltr" autoComplete="tel" onChange={e => setContact(e.target.value)} aria-invalid={touched && contact.trim().length < 5} />{touched && contact.trim().length < 5 && <em>{t.required}</em>}</label>
            </div>
            <div className="order-row"><span className="order-field-label">{t.method}</span>
              <div className="order-chips">{methods.map(m => <button key={m.id} type="button" aria-pressed={method === m.id} className={method === m.id ? "on" : ""} onClick={() => setMethod(m.id)}>{m.label}</button>)}</div>
            </div>
            <details className="order-preview"><summary>متن پیامی که ارسال می‌شود</summary><pre>{message}</pre></details>
            <div className="order-actions">
              <button type="button" className="order-primary order-send" onClick={sendToPanel}><LayoutDashboard size={18} /> {t.sendPanel}</button>
              <button type="button" className="order-ghost" onClick={() => send("whatsapp")}><MessageCircle size={18} /> {t.sendWhatsapp}</button>
              <button type="button" className="order-ghost" onClick={() => send("email")}><Mail size={16} /> {t.sendEmail}</button>
              <button type="button" className="order-ghost" onClick={copy}><ClipboardCopy size={16} /> {copied ? t.copied : t.copy}</button>
            </div>
            {done && <div className="order-done" role="status"><Send size={18} /><div><strong>{t.doneTitle}</strong><p>{t.doneText}</p></div></div>}
            <p className="order-privacy">{t.privacy}</p>
            <div className="order-nav"><button type="button" className="order-ghost" onClick={() => setStep(1)}>{t.back}</button><span /></div>
          </div>}
        </div>
      </div>
    </div>
  </section>;
}
