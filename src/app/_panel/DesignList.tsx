"use client";

import Link from "next/link";
import { ArrowUpLeft, Palette } from "lucide-react";
import type { DemoDesign } from "@/lib/panel/types";
import { Empty, fmtDay } from "./ui";

/** Persian names of the demo builder's business types (kept here so the panels don't load the builder). */
export const businessLabels: Record<string, string> = {
  restaurant: "رستوران", clinic: "کلینیک", shop: "فروشگاه", realestate: "املاک", hotel: "هتل",
  fitness: "ورزش و مربیگری", beauty: "سالن زیبایی", law: "دفتر وکالت", interior: "طراحی داخلی", education: "آموزشگاه",
};

/** Opens the design again in the builder with the same settings. */
export const designHref = (d: DemoDesign) => `/demo/?${new URLSearchParams({ ...d.settings, business: d.business }).toString()}`;

export function DesignList({ designs, admin = false }: { designs: DemoDesign[] | null; admin?: boolean }) {
  if (!designs) return <p className="p-muted">در حال بارگذاری…</p>;
  if (designs.length === 0) return <Empty title={admin ? "هنوز طرحی ذخیره نشده" : "هنوز طرحی نساخته‌ای"} text={admin ? "وقتی کاربرها در دموساز طرح بسازند، اینجا می‌آید." : "در دموساز رنگ، متن و عکس سایتت را انتخاب کن؛ خودکار اینجا ذخیره می‌شود."}
    action={admin ? undefined : <Link prefetch={false} href="/demo/" className="p-btn p-btn-primary"><Palette size={17} /> رفتن به دموساز</Link>} />;
  return <ul className="p-designs">{designs.map(d => {
    const settings = d.settings ?? {};
    return <li key={`${d.user_id}-${d.business}`}>
    <strong><i style={{ background: /^#[0-9a-f]{6}$/i.test(String(settings.accent ?? "")) ? settings.accent : "#a3e635" }} aria-hidden="true" />{d.brand || businessLabels[d.business] || d.business}</strong>
    <small>{businessLabels[d.business] ?? d.business} · {fmtDay(d.updated_at)}</small>
    {typeof settings.headline === "string" && settings.headline && <small dir="auto">«{settings.headline}»</small>}
    {admin && d.customer && <small dir="auto">{d.customer.full_name || "بی‌نام"} · <bdi dir="ltr">{d.customer.phone || d.customer.email}</bdi></small>}
    <Link prefetch={false} href={designHref(d)} className="p-btn p-btn-ghost">{admin ? "دیدن طرح" : "باز کردن و ادامه"} <ArrowUpLeft size={15} /></Link>
  </li>;
  })}</ul>;
}
