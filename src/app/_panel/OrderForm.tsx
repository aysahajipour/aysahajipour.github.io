"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpLeft, Check, CheckCircle2, Sparkles } from "lucide-react";
import { clearOrderDraft, readOrderDraft } from "@/lib/panel/backend";
import { contactMethods, orderBudgets, orderFeatures, orderPackages, orderTimelines, projectTypes, shown, type OrderDraft } from "@/lib/panel/orderOptions";
import type { Backend, Order } from "@/lib/panel/types";
import { errorMessage } from "./ui";


export default function OrderForm({ api, onCreated }: { api: Backend; onCreated: (order: Order) => void }) {
  const [title, setTitle] = useState("");
  const [projectType, setProjectType] = useState<string>(projectTypes[0]);
  const [pkg, setPkg] = useState<string>(orderPackages[1].id);
  const [features, setFeatures] = useState<string[]>([]);
  const [budget, setBudget] = useState(orderBudgets[0]);
  const [timeline, setTimeline] = useState(orderTimelines[0]);
  const [details, setDetails] = useState("");
  const [contact, setContact] = useState(contactMethods[0]);
  const [fromDemo, setFromDemo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [titleMissing, setTitleMissing] = useState(false);
  const [extraFeatures, setExtraFeatures] = useState<string[]>([]);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const draft = readOrderDraft<OrderDraft>();
    if (!draft) return;
    if (draft.title) setTitle(draft.title);
    if (draft.project_type) setProjectType(draft.project_type);
    if (draft.package) setPkg(draft.package);
    if (draft.features) { setFeatures(draft.features); setExtraFeatures(draft.features.filter(f => !orderFeatures.includes(f))); }
    if (draft.budget) setBudget(draft.budget);
    if (draft.details) setDetails(draft.details);
    setFromDemo(true);
  }, []);

  const allFeatures = [...orderFeatures, ...extraFeatures];
  const titleOk = title.trim().length >= 2;
  function toggle(f: string) { setFeatures(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]); }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!titleOk) { setError("نام کسب‌وکار یا پروژه را بنویس (دست‌کم ۲ حرف)."); setTitleMissing(true); titleRef.current?.focus(); return; }
    setBusy(true); setError("");
    try {
      const order = await api.createOrder({ title: title.trim(), project_type: projectType, package: pkg, features, budget, timeline, details: details.trim(), contact_method: contact });
      clearOrderDraft();
      onCreated(order);
    } catch (err) { setError(errorMessage(err)); setBusy(false); }
  }

  return <form className="p-card p-order-form" onSubmit={submit} noValidate>
    {fromDemo && <p className="p-notice"><Sparkles size={17} /> طرحی که در دموساز ساختی در این فرم قرار گرفت؛ فقط ثبتش کن.</p>}
    <div className="p-form-step">
      <label className="p-field"><span>نام کسب‌وکار یا پروژه *</span><input ref={titleRef} value={title} aria-invalid={titleMissing || undefined} aria-describedby={titleMissing ? "of-error" : undefined} onChange={e => { setTitle(e.target.value); setError(""); setTitleMissing(false); }} maxLength={120} dir="auto" placeholder="مثلاً: سایت کافه نارنج" autoFocus /></label>
      <div className="p-field"><span id="of-type-label">چه چیزی لازم داری؟</span><div className="p-chips" role="group" aria-labelledby="of-type-label">{projectTypes.map(t => <button key={t} type="button" aria-pressed={projectType === t} className={projectType === t ? "on" : ""} onClick={() => setProjectType(t)}>{shown(t)}</button>)}</div></div>
      <label className="p-field"><span>یک خط توضیح <small>اختیاری</small></span><textarea rows={3} dir="auto" value={details} onChange={e => setDetails(e.target.value)} maxLength={4000} placeholder="مثلاً: می‌خواهم مشتری‌ها آنلاین نوبت بگیرند." /></label>
      <details className="p-more">
        <summary>جزئیات بیشتر <small>اختیاری: اندازه، امکانات، بودجه، زمان</small></summary>
        <div className="p-field"><span id="of-package-label">اندازه‌ی پروژه</span>
          <div className="p-packages" role="radiogroup" aria-labelledby="of-package-label">{orderPackages.map(p => <label key={p.id} className={pkg === p.id ? "on" : ""}>
            <input type="radio" name="pkg" checked={pkg === p.id} onChange={() => setPkg(p.id)} />
            <small>{p.tag}</small><strong>{shown(p.id)}</strong><p>{p.text}</p><CheckCircle2 className="p-pkg-check" size={19} />
          </label>)}</div>
        </div>
        <div className="p-field"><span id="of-features-label">امکانات لازم</span><div className="p-chips" role="group" aria-labelledby="of-features-label">{allFeatures.map(f => <button key={f} type="button" aria-pressed={features.includes(f)} className={features.includes(f) ? "on" : ""} onClick={() => toggle(f)}>{features.includes(f) && <Check size={14} />}{shown(f)}</button>)}</div></div>
        <div className="p-field"><span id="of-budget-label">بودجه‌ی تقریبی</span><div className="p-chips" role="group" aria-labelledby="of-budget-label">{orderBudgets.map(b => <button key={b} type="button" aria-pressed={budget === b} className={budget === b ? "on" : ""} onClick={() => setBudget(b)}>{shown(b)}</button>)}</div></div>
        <div className="p-field"><span id="of-timeline-label">زمان‌بندی</span><div className="p-chips" role="group" aria-labelledby="of-timeline-label">{orderTimelines.map(t => <button key={t} type="button" aria-pressed={timeline === t} className={timeline === t ? "on" : ""} onClick={() => setTimeline(t)}>{shown(t)}</button>)}</div></div>
        <div className="p-field"><span id="of-contact-label">از چه راهی پیگیری کنم؟</span><div className="p-chips" role="group" aria-labelledby="of-contact-label">{contactMethods.map(c => <button key={c} type="button" aria-pressed={contact === c} className={contact === c ? "on" : ""} onClick={() => setContact(c)}>{shown(c)}</button>)}</div></div>
      </details>
    </div>
    {error && <p className="p-error" id="of-error" role="alert">{error}</p>}
    <div className="p-form-nav">
      <span className="p-muted">بعد از ثبت، ظرف ۲۴ ساعت برای قیمت و زمان پیام می‌دهم.</span>
      <button key="submit" type="submit" className="p-btn p-btn-primary" disabled={busy}>{busy ? "در حال ثبت…" : "ثبت سفارش"} <ArrowUpLeft size={17} /></button>
    </div>
  </form>;
}
