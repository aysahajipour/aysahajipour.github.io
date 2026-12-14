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
  useEffect(() => {
    if (visible || !ref.current || typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setVisible(true); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [visible]);
  return <div ref={ref} className={`sp-photo ${className}`} style={{ backgroundImage: visible ? `url("${src}")` : undefined, backgroundPosition: position || "center" }} role="presentation" />;
}

function BookingBar({ business, city, cta }: { business: Business; city: string; cta: string }) {
  const fields: [string, string, typeof Search][] =
    business === "realestate" ? [["نوع معامله", "خرید", ChevronDown], ["منطقه", city || "همهٔ مناطق", ChevronDown], ["نوع ملک", "آپارتمان", ChevronDown]]
    : business === "hotel" ? [["ورود", "۲۵ آذر", CalendarDays], ["خروج", "۲۸ آذر", CalendarDays], ["مهمان", "۲ نفر", Users]]
    : business === "restaurant" ? [["تاریخ", "امشب", CalendarDays], ["ساعت", "۲۰:۳۰", ChevronDown], ["نفرات", "۴ نفر", Users]]
    : business === "clinic" ? [["تخصص", "پوست و مو", ChevronDown], ["پزشک", "همهٔ پزشکان", ChevronDown], ["زمان", "نزدیک‌ترین", CalendarDays]]
    : business === "shop" ? [["دسته", "مراقبت پوست", ChevronDown], ["نوع پوست", "همه", ChevronDown], ["مرتب‌سازی", "پرفروش", ChevronDown]]
    : [["هدف", "کاهش وزن", ChevronDown], ["سطح", "مبتدی", ChevronDown], ["نوع", "آنلاین", ChevronDown]];
  return <div className="sp-booking">
    {fields.map(([label, value, Icon]) => <div key={label}><small>{label}</small><strong>{value}<Icon size={14} /></strong></div>)}
    <span className="sp-btn sp-btn-solid">{business === "realestate" || business === "shop" ? <Search size={16} /> : null}{cta}</span>
  </div>;
}

export default function SitePreview({ config }: { config: PreviewConfig }) {
  const c = businesses[config.business];
  const images = c.images;
  const hero = config.customImage ? { src: config.customImage, position: "center" } : images[config.imageIndex] || images[0];
  const others = images.filter((_, i) => i !== config.imageIndex);
  const style = { "--acc": config.accent, "--on-acc": onAccent(config.accent) } as CSSProperties;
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
        <div className="sp-proof"><span className="sp-avatars"><i /><i /><i /></span><span><Star size={13} fill="currentColor" /> {c.badge.value} <small>{c.badge.label}</small></span></div>
      </div>
      {config.layout === "split" && <div className="sp-hero-media"><Photo src={hero.src} position={hero.position} /><div className="sp-float"><strong>{c.stats[0][0]}</strong><span>{c.stats[0][1]}</span></div></div>}
      {config.layout === "editorial" && <div className="sp-hero-media sp-wide"><Photo src={hero.src} position={hero.position} /></div>}
    </section>

    <BookingBar business={config.business} city={config.city} cta={config.cta} />

    <section className="sp-stats">{c.stats.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</section>

    <section className="sp-section">
      <div className="sp-section-head"><span className="sp-eyebrow"><i />چرا {brand}؟</span><h3>تجربه‌ای که از اولین کلیک شروع می‌شود</h3></div>
      <div className="sp-cards">{c.cards.map(card => { const Icon = card.icon; return <div key={card.title} className="sp-card"><span className="sp-icon"><Icon size={20} /></span><strong>{card.title}</strong><p>{card.text}</p></div>; })}</div>
    </section>

    <section className="sp-section sp-items-section">
      <div className="sp-section-head sp-row"><h3>{c.itemsTitle}</h3><span className="sp-link">مشاهدهٔ همه <ArrowUpLeft size={14} /></span></div>
      <div className="sp-items">{c.items.map((item, i) => { const img = [others[0], others[1], hero][i] || hero; return <div key={item.title} className="sp-item"><Photo src={img.src} position={img.position} lazy /><div><small>{item.meta}</small><strong>{item.title}</strong><span>{item.price}</span></div></div>; })}</div>
    </section>

    <section className="sp-quote"><Quote size={30} /><p>{c.quote.text}</p><span>— {c.quote.by}</span></section>

    <section className="sp-band"><h3>{c.band}</h3><span className="sp-btn sp-btn-invert">{config.cta}<ArrowUpLeft size={16} /></span></section>

    <footer className="sp-footer"><strong className="sp-logo">{logo}<span>{brand}</span></strong><span>{config.city || "تهران"} • {config.phone || "۰۲۱-۸۸۰۰۰۰۰۰"}</span><span>© ۱۴۰۵ {brand}</span></footer>
  </div>;
}
