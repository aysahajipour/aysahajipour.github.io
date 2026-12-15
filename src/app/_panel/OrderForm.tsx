"use client";

import { useEffect, useState } from "react";
import { ArrowUpLeft, Check, CheckCircle2, Sparkles } from "lucide-react";
import { clearOrderDraft, readOrderDraft } from "@/lib/panel/backend";
import { contactMethods, orderBudgets, orderFeatures, orderPackages, orderTimelines, projectTypes, type OrderDraft } from "@/lib/panel/orderOptions";
import type { Backend, Order } from "@/lib/panel/types";
import { errorMessage } from "./ui";

const steps = ["پروژه", "امکانات و بودجه", "توضیحات و ثبت"];

export default function OrderForm({ api, onCreated }: { api: Backend; onCreated: (order: Order) => void }) {
  const [step, setStep] = useState(0);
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

  const [extraFeatures, setExtraFeatures] = useState<string[]>([]);
  const allFeatures = [...orderFeatures, ...extraFeatures];
  const titleOk = title.trim().length >= 2;
  function toggle(f: string) { setFeatures(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]); }
  function next() {
    if (step === 0 && !titleOk) { setError("نام پروژه یا کسب‌وکار را بنویس."); return; }
    setError(""); setStep(s => Math.min(s + 1, 2));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!titleOk) { setStep(0); setError("نام پروژه یا کسب‌وکار را بنویس."); return; }
    setBusy(true); setError("");
    try {
      const order = await api.createOrder({ title: title.trim(), project_type: projectType, package: pkg, features, budget, timeline, details: details.trim(), contact_method: contact });
      clearOrderDraft();
      onCreated(order);
    } catch (err) { setError(errorMessage(err)); setBusy(false); }
  }

  return <form className="p-card p-order-form" onSubmit={submit} noValidate>
    {fromDemo && <p className="p-notice"><Sparkles size={17} /> طرحی که در دموساز ساختی در این فرم قرار گرفت؛ فقط بررسی و ثبتش کن.</p>}
    <ol className="p-steps">{steps.map((s, i) => <li key={s} className={i === step ? "on" : i < step ? "done" : ""}>
      <button type="button" onClick={() => (i <= step || titleOk) && setStep(i)} aria-current={i === step ? "step" : undefined}><b>{i < step ? <Check size={13} /> : (i + 1).toLocaleString("fa-IR")}</b>{s}</button>
    </li>)}</ol>

    {step === 0 && <div className="p-form-step">
      <label className="p-field"><span>نام پروژه یا کسب‌وکار *</span><input value={title} onChange={e => setTitle(e.target.value)} maxLength={120} dir="auto" placeholder="مثلاً: سایت کافه نارنج" autoFocus /></label>
      <div className="p-field"><span id="of-type-label">نوع پروژه</span><div className="p-chips" role="group" aria-labelledby="of-type-label">{projectTypes.map(t => <button key={t} type="button" aria-pressed={projectType === t} className={projectType === t ? "on" : ""} onClick={() => setProjectType(t)}>{t}</button>)}</div></div>
      <div className="p-field"><span id="of-package-label">اندازهٔ پروژه</span>
        <div className="p-packages" role="radiogroup" aria-labelledby="of-package-label">{orderPackages.map(p => <label key={p.id} className={pkg === p.id ? "on" : ""}>
          <input type="radio" name="pkg" checked={pkg === p.id} onChange={() => setPkg(p.id)} />
          <small>{p.tag}</small><strong>{p.id}</strong><p>{p.text}</p><CheckCircle2 className="p-pkg-check" size={19} />
        </label>)}</div>
      </div>
    </div>}

    {step === 1 && <div className="p-form-step">
      <div className="p-field"><span id="of-features-label">امکانات لازم <small>هر چند تا که لازم است</small></span><div className="p-chips" role="group" aria-labelledby="of-features-label">{allFeatures.map(f => <button key={f} type="button" aria-pressed={features.includes(f)} className={features.includes(f) ? "on" : ""} onClick={() => toggle(f)}>{features.includes(f) && <Check size={14} />}{f}</button>)}</div></div>
      <div className="p-field"><span id="of-budget-label">بودجهٔ تقریبی</span><div className="p-chips" role="group" aria-labelledby="of-budget-label">{orderBudgets.map(b => <button key={b} type="button" aria-pressed={budget === b} className={budget === b ? "on" : ""} onClick={() => setBudget(b)}>{b}</button>)}</div></div>
      <div className="p-field"><span id="of-timeline-label">زمان‌بندی</span><div className="p-chips" role="group" aria-labelledby="of-timeline-label">{orderTimelines.map(t => <button key={t} type="button" aria-pressed={timeline === t} className={timeline === t ? "on" : ""} onClick={() => setTimeline(t)}>{t}</button>)}</div></div>
    </div>}

    {step === 2 && <div className="p-form-step">
      <label className="p-field"><span>توضیح پروژه <small>اختیاری، ولی هر چه دقیق‌تر بهتر</small></span><textarea rows={6} dir="auto" value={details} onChange={e => setDetails(e.target.value)} maxLength={4000} placeholder="هدف سایت، مخاطبان، سایت‌های نمونه‌ای که دوست داری، یا هر چیزی که در لیست نبود." /></label>
      <div className="p-field"><span id="of-contact-label">از چه راهی پیگیری کنم؟</span><div className="p-chips" role="group" aria-labelledby="of-contact-label">{contactMethods.map(c => <button key={c} type="button" aria-pressed={contact === c} className={contact === c ? "on" : ""} onClick={() => setContact(c)}>{c}</button>)}</div></div>
      <div className="p-review">
        <div><small>پروژه</small><strong dir="auto">{title || "—"}</strong></div>
        <div><small>نوع و اندازه</small><strong>{projectType} · {pkg}</strong></div>
        <div><small>بودجه و زمان</small><strong>{budget} · {timeline}</strong></div>
        {features.length > 0 && <div><small>امکانات</small><strong>{features.join("، ")}</strong></div>}
      </div>
    </div>}

    {error && <p className="p-error" role="alert">{error}</p>}
    <div className="p-form-nav">
      {step > 0 ? <button type="button" className="p-btn p-btn-ghost" onClick={() => setStep(s => s - 1)}>قبلی</button> : <span />}
      {step < 2 ? <button key="next" type="button" className="p-btn p-btn-primary" onClick={next}>مرحلهٔ بعد <ArrowUpLeft size={17} /></button>
        : <button key="submit" type="submit" className="p-btn p-btn-primary" disabled={busy}>{busy ? "در حال ثبت…" : "ثبت نهایی سفارش"} <CheckCircle2 size={17} /></button>}
    </div>
  </form>;
}
