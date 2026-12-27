"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpLeft, CalendarDays, ChevronDown, Menu, Phone, Quote, Search, Star, Users } from "lucide-react";
import { businesses, type Business, type Corners, type HeroLayout, type Surface } from "./demoContent";
import "./site-preview.css";

export type PreviewConfig = {
  business: Business;
  brand: string;
  headline: string;
  subline: string;
  cta: string;
  city: string;
  phone: string;
  accent: string;
  layout: HeroLayout;
  surface: Surface;
  corners: Corners;
  imageIndex: number;
  customImage: string | null;
  logo: string | null;
};

const channels = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** The same hue, dark enough to read as text on a light page and behind white text. */
export function readableAccent(hex: string) {
  let rgb = channels(hex);
  const light = (c: number[]) => { const [r, g, b] = c.map(v => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  while (light(rgb) > 0.145) rgb = rgb.map(v => v * 0.96);
  return `#${rgb.map(v => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
}

/** Readable text colour for a given accent background. */
export function onAccent(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.42 ? "#111111" : "#ffffff";
}

/* Photos are CSS backgrounds, not <img>, so there is no "save image" or drag target. */
function Photo({ src, position, className = "", lazy = false }: { src: string; position?: string; className?: string; lazy?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!lazy);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!visible) return;
    setLoaded(false);
    const img = new Image();
    img.onload = img.onerror = () => setLoaded(true);
    img.src = src;
    if (img.complete) setLoaded(true);
  }, [visible, src]);
  useEffect(() => {
    if (visible || !ref.current || typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setVisible(true); io.disconnect(); } }, { rootMargin: "900px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [visible]);
  return <div ref={ref} className={`sp-photo ${loaded ? "is-loaded" : ""} ${className}`} style={{ backgroundImage: visible ? `url("${src}")` : undefined, backgroundPosition: position || "center" }} role="presentation" />;
}

/** A date a few days from today in the Persian calendar, e.g. «۵ دی». */
const stayDate = (days: number) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "long" }).format(new Date(Date.now() + days * 864e5));

function BookingBar({ business, city, action }: { business: Business; city: string; action: string }) {
  const fields: [string, string, typeof Search][] =
    business === "realestate" ? [["نوع معامله", "خرید", ChevronDown], ["منطقه", city || "همه‌ی مناطق", ChevronDown], ["نوع ملک", "آپارتمان", ChevronDown]]
    : business === "hotel" ? [["ورود", stayDate(7), CalendarDays], ["خروج", stayDate(10), CalendarDays], ["مهمان", "۲ نفر", Users]]
    : business === "restaurant" ? [["تاریخ", "امشب", CalendarDays], ["ساعت", "۲۰:۳۰", ChevronDown], ["نفرات", "۴ نفر", Users]]
    : business === "clinic" ? [["تخصص", "پوست و مو", ChevronDown], ["پزشک", "همه‌ی پزشکان", ChevronDown], ["زمان", "نزدیک‌ترین", CalendarDays]]
    : business === "shop" ? [["دسته", "مراقبت پوست", ChevronDown], ["نوع پوست", "همه", ChevronDown], ["مرتب‌سازی", "پرفروش", ChevronDown]]
    : business === "beauty" ? [["خدمت", "رنگ و لایت", ChevronDown], ["متخصص", "فرقی ندارد", ChevronDown], ["روز", "پنجشنبه", CalendarDays]]
    : business === "law" ? [["موضوع", "ملکی", ChevronDown], ["نوع جلسه", "آنلاین", ChevronDown], ["زمان", "نزدیک‌ترین", CalendarDays]]
    : business === "interior" ? [["نوع فضا", "آپارتمان", ChevronDown], ["متراژ", "۱۲۰ متر", ChevronDown], ["خدمت", "طراحی و اجرا", ChevronDown]]
    : business === "education" ? [["دوره", "انگلیسی", ChevronDown], ["سطح", "متوسط", ChevronDown], ["نوع کلاس", "آنلاین", ChevronDown]]
    : [["هدف", "کاهش وزن", ChevronDown], ["سطح", "مبتدی", ChevronDown], ["نوع", "آنلاین", ChevronDown]];
  return <div className="sp-booking">
    {fields.map(([label, value, Icon]) => <div key={label}><small>{label}</small><strong>{value}<Icon size={14} /></strong></div>)}
    <span className="sp-btn sp-btn-solid">{business === "realestate" || business === "shop" ? <Search size={16} /> : null}{action}</span>
  </div>;
}

export default function SitePreview({ config }: { config: PreviewConfig }) {
  const c = businesses[config.business];
  const images = c.images;
  const hero = config.customImage ? { src: config.customImage, position: "center" } : images[config.imageIndex] || images[0];
  const others = images.filter((_, i) => i !== config.imageIndex);
  const onAcc = onAccent(config.accent);
  const readable = readableAccent(config.accent);
  // White text needs a deep enough colour behind it; text in the accent colour needs the same on a light page.
  const style = { "--acc": onAcc === "#ffffff" ? readable : config.accent, "--acc-ink": config.surface === "dark" ? config.accent : readable, "--on-acc": onAcc } as CSSProperties;
  const brand = config.brand;
  const BizIcon = c.icon;

  const logo = config.logo
    ? <span className="sp-logo-img" style={{ backgroundImage: `url("${config.logo}")` }} role="img" aria-label={brand} />
    : <span className="sp-logo-mark"><BizIcon size={17} /></span>;

  return <div className={`sp sp-${config.surface} sp-${config.layout} sp-r-${config.corners}`} style={style}>
    <div className="sp-topbar"><span>{c.eyebrow}{config.city ? ` • ${config.city}` : ""}</span><span><Phone size={12} /> {config.phone || "۰۲۱-۸۸۰۰۰۰۰۰"}</span></div>
    <header className="sp-nav">
      <strong className="sp-logo">{logo}<span>{brand}</span></strong>
      <nav>{c.nav.map(item => <span key={item}>{item}</span>)}</nav>
      <span className="sp-btn sp-btn-solid sp-nav-cta">{config.cta}<ArrowUpLeft size={15} /></span>
      <Menu className="sp-burger" size={22} />
    </header>

    <section className="sp-hero">
      {config.layout !== "split" && config.layout !== "editorial" && <Photo src={hero.src} position={hero.position} className="sp-hero-bg" />}
      <div className="sp-hero-copy">
        <span className="sp-eyebrow"><i />{c.eyebrow}</span>
        <h2>{config.headline}</h2>
        <p>{config.subline}</p>
        <div className="sp-actions"><span className="sp-btn sp-btn-solid">{config.cta}<ArrowUpLeft size={16} /></span><span className="sp-btn sp-btn-ghost">{c.secondary}</span></div>
        <div className="sp-proof"><span className="sp-avatars">{c.people.map(p => <i key={p}>{p}</i>)}</span><span><Star size={13} fill="currentColor" /> {c.badge.value} <small>{c.badge.label}</small></span></div>
      </div>
      {config.layout === "split" && <div className="sp-hero-media"><Photo src={hero.src} position={hero.position} /><div className="sp-float"><strong>{c.stats[0][0]}</strong><span>{c.stats[0][1]}</span></div></div>}
      {config.layout === "editorial" && <div className="sp-hero-media sp-wide"><Photo src={hero.src} position={hero.position} /></div>}
    </section>

    <BookingBar business={config.business} city={config.city} action={c.search} />

    <section className="sp-stats">{c.stats.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</section>

    <section className="sp-section">
      <div className="sp-section-head"><span className="sp-eyebrow"><i />چرا {brand}؟</span><h3>{c.why}</h3></div>
      <div className="sp-cards">{c.cards.map(card => { const Icon = card.icon; return <div key={card.title} className="sp-card"><span className="sp-icon"><Icon size={20} /></span><strong>{card.title}</strong><p>{card.text}</p></div>; })}</div>
    </section>

    <section className="sp-section sp-items-section">
      <div className="sp-section-head sp-row"><h3>{c.itemsTitle}</h3><span className="sp-link">مشاهده‌ی همه <ArrowUpLeft size={14} /></span></div>
      <div className="sp-items">{c.items.map((item, i) => { const img = [others[0], others[1], hero][i] || hero; return <div key={item.title} className="sp-item"><Photo src={img.src} position={img.position} lazy /><div><small>{item.meta}</small><strong>{item.title}</strong><span>{item.price}</span></div></div>; })}</div>
    </section>

    <section className="sp-feature">
      <div className="sp-feature-media"><Photo src={(others[0] || hero).src} position="70% 65%" className="sp-zoom" /></div>
      <div className="sp-feature-body">
        <span className="sp-eyebrow"><i />{c.feature.eyebrow}</span>
        <h3>{c.feature.title}</h3>
        <p>{c.feature.text}</p>
        <ul>{c.feature.rows.map(([a, b, v]) => <li key={a}><strong>{a}</strong><small>{b}</small><span>{v}</span></li>)}</ul>
      </div>
    </section>

    <section className="sp-quote"><Quote size={30} /><p>{c.quote.text}</p><span>— {c.quote.by}</span></section>

    <section className="sp-band"><h3>{c.band}</h3><span className="sp-btn sp-btn-invert">{config.cta}<ArrowUpLeft size={16} /></span></section>

    <footer className="sp-footer">
      <div className="sp-foot-brand"><strong className="sp-logo">{logo}<span>{brand}</span></strong><p>{c.eyebrow}</p></div>
      <div><b>دسترسی سریع</b>{c.nav.map(item => <span key={item}>{item}</span>)}</div>
      <div><b>تماس</b><span>{config.city || "تهران"}</span><span>{config.phone || "۰۲۱-۸۸۰۰۰۰۰۰"}</span></div>
      <div className="sp-foot-bottom"><span>© ۱۴۰۵ {brand}</span><span>طراحی سایت: LIMESTACK.DEV</span></div>
    </footer>
  </div>;
}
