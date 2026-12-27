"use client";

import { Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import { leadStatusLabels, type Lead, type LeadStatus } from "@/lib/panel/types";
import { Empty, fmtDate } from "@/app/_panel/ui";

const statuses = Object.keys(leadStatusLabels) as LeadStatus[];
const latinDigits = (v: string) => v.replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660));

/** Contact links for what the visitor typed: an email, a phone number, or plain text (e.g. a Telegram id). */
function ContactLinks({ contact }: { contact: string }) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return <a href={`mailto:${contact}`} dir="ltr"><Mail size={15} /> {contact}</a>;
  const phone = latinDigits(contact).replace(/[\s()-]/g, "");
  if (!/^\+?\d{8,15}$/.test(phone)) return <bdi dir="auto">{contact}</bdi>;
  const mobile = phone.match(/^(?:\+98|0098|98|0)?(9\d{9})$/);
  const wa = mobile ? `98${mobile[1]}` : phone.startsWith("+") ? phone.slice(1) : "";
  return <>
    <a href={`tel:${phone}`} dir="ltr"><Phone size={15} /> {phone}</a>
    {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> واتساپ</a>}
  </>;
}

/** Requests sent from the public order form without an account (supabase/leads.sql). */
export default function LeadsView({ leads, missing, onStatus, onDelete }: { leads: Lead[] | null; missing: boolean; onStatus: (id: string, status: LeadStatus) => void; onDelete: (id: string) => void }) {
  return <>
    <div className="p-page-head"><h1>درخواست‌های سایت</h1><p>سفارش‌هایی که بازدیدکننده‌ها بدون ساختن حساب از فرم سایت فرستاده‌اند.</p></div>
    {missing ? <section className="p-card"><Empty title="این بخش هنوز فعال نشده" text="فایل supabase/leads.sql را یک بار در SQL Editor سوپابیس اجرا کن." /></section>
      : !leads ? <p className="p-muted">در حال بارگذاری…</p>
      : !leads.length ? <section className="p-card"><Empty title="هنوز درخواستی نیامده" text="وقتی کسی فرم سفارش سایت را بفرستد، اینجا می‌آید." /></section>
      : <ul className="p-leads">{/* Unanswered requests first; within each group the newest is on top. */}
        {[...leads].sort((a, b) => Number(b.status === "new") - Number(a.status === "new")).map(l => <li key={l.id} className={`p-card${l.status === "new" ? " p-lead-new" : ""}`}>
        <div className="p-lead-head"><strong><bdi dir="auto">{l.name}</bdi></strong><small>{fmtDate(l.created_at)}</small></div>
        <div className="p-lead-contact"><ContactLinks contact={l.contact} /></div>
        <p className="p-muted">{[l.project_type, l.package].filter(Boolean).join(" · ")}</p>
        <p dir="auto">{l.goal}</p>
        <details><summary>متن کامل</summary><pre dir="auto">{l.message}</pre></details>
        <div className="p-chips" role="group" aria-label="وضعیت پیگیری">{statuses.map(s => <button key={s} type="button" aria-pressed={l.status === s} className={l.status === s ? "on" : ""} onClick={() => { if (l.status !== s) onStatus(l.id, s); }}>{leadStatusLabels[s]}</button>)}
          <button type="button" className="p-lead-delete" onClick={() => { if (window.confirm(`درخواست «${l.name}» برای همیشه پاک شود؟`)) onDelete(l.id); }}><Trash2 size={14} /> پاک کردن</button></div>
      </li>)}</ul>}
  </>;
}
