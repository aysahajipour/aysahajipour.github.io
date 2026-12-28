"use client";

import { useEffect, useRef, useState } from "react";
import { AppWindow, Bot, Check, Globe, Lightbulb, Mail, MessageCircle, Phone, RefreshCw, Send, ShoppingBag, Sparkles, X } from "lucide-react";
import { site } from "@/lib/site";
import { clearBriefDraft, DRAFT_EVENT, type BriefDraft, readBriefDraft, submitLead } from "@/lib/leads";
import { contactOk } from "@/lib/contact";
import { requestedTechOptions } from "@/lib/tech";
import OrderPath from "./OrderPath";
import ToonArt from "./ToonArt";
import BriefOptionPicker, { type BriefOption } from "./BriefOptionPicker";
import type { Dictionary, Locale } from "@/i18n";
import { localeMeta } from "@/i18n/config";
import "./brief-simple.css";

const projectIcons = [Globe, ShoppingBag, Bot, AppWindow, RefreshCw, Lightbulb];
const pageMarkers = ["?", "01", "04", "08+"];
const timelineMarkers = ["?", "NOW", "1M", "3M", "..."];
const contactMarkers = ["WA", "TEL", "@", "TG"];
const toOptions = (labels: readonly string[], markers: readonly string[]): BriefOption[] => labels.map((label, i) => ({ value: label, label, marker: markers[i] }));
const emptyTech: string[] = [];
/** What the line above the form says while the three required answers come in, by how many are still missing (0 to 3). */
const leftWords: Record<Locale, [string, string, string, string]> = {
  fa: ["همه‌چیز آماده است، بفرستش", "فقط یک جواب دیگر مانده", "دو جواب دیگر مانده", "سه جواب کوتاه لازم است"],
  en: ["All set, ready to send", "One answer left", "Two answers left", "Three short answers needed"],
  fr: ["Tout est prêt à envoyer", "Encore une réponse", "Encore deux réponses", "Trois réponses courtes suffisent"],
  ar: ["كل شيء جاهز للإرسال", "بقي جواب واحد", "بقي جوابان", "ثلاثة أجوبة قصيرة تكفي"],
};

function projectIcon(i: number) {
  const Icon = projectIcons[i];
  return Icon ? <Icon size={18}/> : undefined;
}

type FieldId = "brief-goal" | "brief-name" | "brief-contact" | "brief-url";
const fieldOrder: FieldId[] = ["brief-goal", "brief-name", "brief-contact", "brief-url"];

export default function ProjectBrief({ demoSummary, initialSelectedTech = emptyTech, t, lang, kicker }: { demoSummary?: string; initialSelectedTech?: string[]; t: Dictionary["brief"]; lang: Locale; kicker?: string }) {
  const projectOptions: BriefOption[] = t.projectTypes.map((o, i) => ({ value: o.label, label: o.label, detail: o.detail, marker: projectIcon(i) }));
  const pageOptions = toOptions(t.pages, pageMarkers);
  const timelineOptions = toOptions(t.timelines, timelineMarkers);
  const budgetOptions = toOptions(t.budgets, t.budgetMarkers);
  const contactOptions = toOptions(t.contactMethods, contactMarkers);
  const m = t.msg;
  const formRef = useRef<HTMLFormElement>(null);
  const [projectType, setProjectType] = useState(projectOptions[0].value);
  const [business, setBusiness] = useState("");
  const [industry, setIndustry] = useState("");
  const [existingUrl, setExistingUrl] = useState("");
  const [goal, setGoal] = useState("");
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [pages, setPages] = useState(t.pages[0]);
  const [selectedTech, setSelectedTech] = useState<string[]>(initialSelectedTech);
  const [timeline, setTimeline] = useState(t.timelines[0]);
  const [budget, setBudget] = useState(t.budgets[0]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [contactMethod, setContactMethod] = useState(t.contactMethods[0]);
  const [notes, setNotes] = useState("");
  const [opened, setOpened] = useState(false);
  const [pkg, setPkg] = useState("");
  const [direct, setDirect] = useState<"idle" | "busy" | "sent" | "failed">("idle");
  const [errors, setErrors] = useState<Partial<Record<FieldId, string>>>({});
  const [showSummary, setShowSummary] = useState(false);
  const isDemo = Boolean(demoSummary);
  // The form is in the HTML before its script runs. On a slow connection a visitor can fill it in and press send
  // in that gap; the browser would then reload the page and lose the order. So the buttons stay disabled until the
  // script is ready, and whatever was typed before that is picked up here.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const typed = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? "";
    const early: [string, (v: string) => void][] = [["brief-goal", setGoal], ["brief-name", setName], ["brief-contact", setContact], ["brief-business", setBusiness], ["brief-url", setExistingUrl], ["brief-notes", setNotes]];
    for (const [id, set] of early) { const v = typed(id); if (v) set(v); }
    const type = formRef.current?.querySelector<HTMLInputElement>('input[name="project-type"]:checked')?.value;
    if (type) setProjectType(type);
    setReady(true);
  }, []);
  const doneRef = useRef<HTMLDivElement>(null);
  // The form is much taller than the confirmation, so bring the confirmation back into view.
  useEffect(() => {
    if (direct !== "sent") return;
    doneRef.current?.focus({ preventScroll: true });
    doneRef.current?.scrollIntoView({ block: "center" });
  }, [direct]);

  useEffect(() => { if (isDemo) setSelectedTech(initialSelectedTech); }, [isDemo, initialSelectedTech]);

  // A package button further up the page ("start with this package") or the price calculator chose a package.
  useEffect(() => {
    let filled = "";
    const fill = (draft: BriefDraft) => {
      setPkg(draft.pkg || "");
      // Notes the visitor typed stay; only an earlier automatic text is replaced.
      const before = filled;
      filled = draft.notes || "";
      setNotes(current => !current.trim() || current === before ? draft.notes || "" : current);
      if (draft.goal) setGoal(current => current || draft.goal!);
      if (draft.projectType && t.projectTypes.some(o => o.label === draft.projectType)) setProjectType(draft.projectType);
    };
    const saved = readBriefDraft();
    if (saved) fill(saved);
    const onDraft = (e: Event) => { fill((e as CustomEvent<BriefDraft>).detail); setDirect(state => state === "sent" ? "idle" : state); };
    window.addEventListener(DRAFT_EVENT, onDraft);
    const onClick = (e: MouseEvent) => {
      const name = (e.target as Element | null)?.closest?.<HTMLElement>("[data-package]")?.dataset.package;
      // Choosing a package after an order was sent starts a new order.
      if (name) { setPkg(name); setDirect(state => state === "sent" ? "idle" : state); }
    };
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("click", onClick); window.removeEventListener(DRAFT_EVENT, onDraft); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sep = t.listSeparator;
  const colon = lang === "fr" ? "\u00a0: " : ": ";
  const line = (label: string, value: string) => `${label}${colon}${value}`;
  const message = [
    m.greeting,
    `\n— ${m.business} —`,
    line(m.projectType, projectType),
    ...(pkg ? [line(t.packageLabel, pkg)] : []),
    ...(business.trim() ? [line(m.businessName, business.trim())] : []),
    ...(industry.trim() ? [line(m.industry, industry.trim())] : []),
    ...(existingUrl.trim() ? [line(m.existingUrl, existingUrl.trim())] : []),
    `\n— ${m.goals} —`,
    line(m.goal, goal.trim()),
    ...(selectedFeatures.length ? [line(m.features, selectedFeatures.join(sep))] : []),
    `\n— ${m.scope} —`,
    line(m.pages, pages),
    line(m.timeline, timeline),
    line(m.budget, budget),
    ...(selectedTech.length ? [line(m.tech, selectedTech.join(sep))] : []),
    ...(notes.trim() ? [line(m.notes, notes.trim())] : []),
    `\n— ${m.contact} —`,
    line(m.name, name.trim()),
    line(m.contactValue, contact.trim()),
    line(m.contactMethod, contactMethod),
    line(m.language, localeMeta[lang].label),
    ...(demoSummary ? [`\n— ${m.demo} —`, demoSummary] : []),
  ].join("\n");

  function toggle(value: string, current: string[], setter: (next: string[]) => void) {
    setter(current.includes(value) ? current.filter(item => item !== value) : [...current, value]);
  }
  const checks: Record<FieldId, () => string | undefined> = {
    "brief-goal": () => goal.trim().length < 10 || (goal.match(/\p{L}/gu)?.length ?? 0) < 5 ? t.errors.goal : undefined,
    "brief-name": () => (name.match(/\p{L}/gu)?.length ?? 0) < 2 ? t.errors.name : undefined,
    "brief-contact": () => !contactOk(contact) ? t.errors.contact : undefined,
    "brief-url": () => existingUrl.trim() && !/^https?:\/\/[^\s.]+\.\S+$/i.test(existingUrl.trim()) ? t.errors.url : undefined,
  };
  /** Inline, localized validation: marks each field, then moves focus to the first one to fix. */
  function validate() {
    const next: Partial<Record<FieldId, string>> = {};
    for (const id of fieldOrder) { const err = checks[id](); if (err) next[id] = err; }
    setErrors(next);
    const first = fieldOrder.find(id => next[id]);
    setShowSummary(Boolean(first));
    if (!first) return true;
    const el = document.getElementById(first);
    const details = el?.closest("details");
    if (details && !details.open) details.open = true;
    el?.focus();
    return false;
  }
  /** Once a field has been flagged, re-check it as the visitor types so the message clears as soon as it is fixed. */
  useEffect(() => {
    setErrors(current => {
      let changed = false;
      const next = { ...current };
      for (const id of fieldOrder) if (current[id]) { const err = checks[id](); if (err !== current[id]) { changed = true; if (err) next[id] = err; else delete next[id]; } }
      return changed ? next : current;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal, name, contact, existingUrl]);
  const fieldProps = (id: FieldId) => ({ id, "aria-invalid": errors[id] ? true : undefined, "aria-describedby": errors[id] ? `${id}-error` : undefined });
  const answered = (["brief-goal", "brief-name", "brief-contact"] as const).map(id => !checks[id]());
  const left = answered.filter(ok => !ok).length;
  const tick = (i: number) => answered[i] ? <Check className="brief-tick" size={14} strokeWidth={3} aria-hidden="true"/> : null;
  const fieldError = (id: FieldId) => errors[id] ? <p className="brief-simple-error" id={`${id}-error`}>{errors[id]}</p> : null;

  /** Main action: the request goes straight to the admin panel. "Sent" is shown only once the server confirmed it. */
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (direct === "busy" || !validate()) return;
    setDirect("busy");
    const ok = await submitLead({ name: name.trim(), contact: contact.trim(), goal: goal.trim(), projectType, pkg, message, lang });
    if (ok) clearBriefDraft();
    setDirect(ok ? "sent" : "failed");
  }
  function sendWhatsapp() {
    if (!validate()) return;
    // encodeURIComponent keeps spaces as %20: WhatsApp shows a literal "+" for form-style encoding.
    const sepChar = site.whatsapp.includes("?") ? "&" : "?";
    window.open(`${site.whatsapp}${sepChar}text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    setOpened(true);
  }
  function sendEmail() {
    if (!validate()) return;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(message)}`;
    setOpened(true);
  }

  const isFirstChoice = (value: string, options: readonly string[]) => value === options[0];
  const extrasCount = [business, industry, existingUrl, notes].filter(v => v.trim()).length + selectedFeatures.length + selectedTech.length
    + [!isFirstChoice(pages, t.pages), !isFirstChoice(timeline, t.timelines), !isFirstChoice(budget, t.budgets), !isFirstChoice(contactMethod, t.contactMethods)].filter(Boolean).length;

  return <section className={demoSummary ? "project-brief brief-simple demo-project-brief" : "project-brief brief-simple"} id={demoSummary ? "request" : "project-brief"} aria-labelledby="brief-title"><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">{kicker ?? t.label}</span><span>{t.label}</span></div>
    <div className="brief-simple-grid">
      <div className="brief-simple-copy">
        <h2 id="brief-title">{demoSummary ? <>{t.demoTitleA} <em>{t.demoTitleB}</em></> : <>{t.titleA} <em>{t.titleB}</em></>}</h2>
        <p>{t.intro}</p>
        <ol className="brief-simple-how">{t.stepNames.map((step, i) => <li key={step}><b aria-hidden="true">{(i + 1).toLocaleString(lang === "fa" ? "fa-IR" : lang === "ar" ? "ar-EG" : "en-US")}</b><span>{step}</span></li>)}</ol>
        <p className="brief-simple-privacy"><Sparkles size={15} aria-hidden="true"/> {demoSummary ? t.demoSideNote : t.privacy}</p>
        <div className="brief-toon"><ToonArt name="girl" sizes="(max-width:900px) 70vw, 400px"/></div>
      </div>
      {direct === "sent" ? <div className="brief-simple-form brief-simple-done" role="status" tabIndex={-1} ref={doneRef}>
        <span className="brief-sent" aria-hidden="true"><Check size={34} strokeWidth={3}/></span>
        <h3>{t.sentTitle}</h3>
        <p>{t.sentBody}</p>
        <p className="brief-simple-done-contact" dir="auto">{contact.trim()}</p>
        <OrderPath lang={lang} done={1}/>
        <button type="button" className="brief-simple-email" onClick={sendWhatsapp}>{t.sentWhatsapp} <MessageCircle size={16} aria-hidden="true"/></button>
        <button type="button" className="brief-simple-again" onClick={() => { setGoal(""); setNotes(""); setPkg(""); setDirect("idle"); }}>{t.sentAgain}</button>
      </div> : <form ref={formRef} className="brief-simple-form" onSubmit={send} noValidate>
        <div className={left ? "brief-left" : "brief-left is-full"}><p>{leftWords[lang][left]}</p><span aria-hidden="true">{answered.map((_, i) => <i key={i} className={i < answered.length - left ? "on" : undefined}/>)}</span></div>
        {pkg && <p className="brief-simple-package"><span>{t.packageLabel}{colon}<strong>{pkg}</strong></span><button type="button" onClick={() => { setPkg(""); clearBriefDraft(); }} aria-label={t.packageClear}><X size={16} aria-hidden="true"/></button></p>}
        <BriefOptionPicker name="project-type" title={t.projectTypeTitle} value={projectType} options={projectOptions} onChange={setProjectType} variant="project" pickOne={t.pickOne}/>
        <div className="brief-simple-field">
          <label htmlFor="brief-goal">{t.goal}{tick(0)}</label>
          <textarea {...fieldProps("brief-goal")} required minLength={10} maxLength={500} rows={3} value={goal} onChange={e => setGoal(e.target.value)} placeholder={t.goalPlaceholder}/>
          {goal.trim().length < 10 && <div className="brief-ideas"><span>{t.goalIdeasLead}</span>{t.goalIdeas.map(idea => <button key={idea} type="button" onClick={() => setGoal(idea)}>{idea}</button>)}</div>}
          {fieldError("brief-goal")}
        </div>
        <div className="brief-simple-two">
          <div className="brief-simple-field"><label htmlFor="brief-name">{t.name}{tick(1)}</label><input {...fieldProps("brief-name")} required minLength={2} maxLength={70} value={name} onChange={e => setName(e.target.value)} placeholder={t.namePlaceholder} autoComplete="name"/>{fieldError("brief-name")}</div>
          <div className="brief-simple-field"><label htmlFor="brief-contact">{t.contact}{tick(2)}</label><input {...fieldProps("brief-contact")} required minLength={5} maxLength={100} value={contact} onChange={e => setContact(e.target.value)} placeholder={t.contactPlaceholder} autoComplete="tel" dir="auto"/>{fieldError("brief-contact")}</div>
        </div>
        <details className="brief-simple-more">
          <summary><span>{t.extras}</span> <small>{extrasCount ? `✓ ${extrasCount}` : t.extrasHint}</small></summary>
          <div className="brief-simple-more-body">
            <div className="brief-simple-two">
              <div className="brief-simple-field"><label htmlFor="brief-business">{t.business}</label><input id="brief-business" value={business} onChange={e => setBusiness(e.target.value)} maxLength={70} placeholder={t.businessPlaceholder} autoComplete="organization"/></div>
              <div className="brief-simple-field"><label htmlFor="brief-url">{t.existingUrl}</label><input {...fieldProps("brief-url")} type="url" value={existingUrl} onChange={e => setExistingUrl(e.target.value)} maxLength={180} dir="ltr" placeholder="https://example.com"/>{fieldError("brief-url")}</div>
            </div>
            <div className="brief-simple-field"><strong className="brief-simple-label">{t.featuresTitle}</strong><div className="brief-chips">{t.features.map(item => <button type="button" key={item} aria-pressed={selectedFeatures.includes(item)} onClick={() => toggle(item, selectedFeatures, setSelectedFeatures)}>{selectedFeatures.includes(item) && <Check size={14} aria-hidden="true"/>} {item}</button>)}</div></div>
            <BriefOptionPicker name="budget" title={t.budgetTitle} value={budget} options={budgetOptions} onChange={setBudget} pickOne={t.pickOne}/>
            <BriefOptionPicker name="timeline" title={t.timelineTitle} value={timeline} options={timelineOptions} onChange={setTimeline} pickOne={t.pickOne}/>
            <BriefOptionPicker name="pages" title={t.pagesTitle} value={pages} options={pageOptions} onChange={setPages} pickOne={t.pickOne}/>
            <BriefOptionPicker name="contact-method" title={t.contactMethodTitle} value={contactMethod} options={contactOptions} onChange={setContactMethod} variant="contact" pickOne={t.pickOne}/>
            <div className="brief-simple-field"><strong className="brief-simple-label">{t.techTitle}</strong><div className="brief-chips" dir="ltr">{requestedTechOptions.map(item => <button type="button" key={item} aria-pressed={selectedTech.includes(item)} onClick={() => toggle(item, selectedTech, setSelectedTech)}>{item}</button>)}</div></div>
            <div className="brief-simple-field"><label htmlFor="brief-notes">{t.notes}</label><textarea id="brief-notes" maxLength={700} rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder={t.notesPlaceholder}/></div>
          </div>
        </details>
        <div className="brief-simple-actions">
          <button type="submit" className={direct === "busy" ? "brief-simple-send is-busy" : left ? "brief-simple-send" : "brief-simple-send is-ready"} aria-busy={direct === "busy" || undefined} disabled={!ready || direct === "busy"}>{direct === "busy" ? t.sending : t.sendDirect} <Send size={18} aria-hidden="true"/></button>
          <button type="button" className="brief-simple-email" disabled={!ready} onClick={sendWhatsapp}>{t.sendWhatsapp} <MessageCircle size={16} aria-hidden="true"/></button>
          <button type="button" className="brief-simple-email" disabled={!ready} onClick={sendEmail}>{t.sendEmail} <Mail size={16} aria-hidden="true"/></button>
        </div>
        {showSummary && Object.keys(errors).length > 0 && <p className="brief-simple-error brief-simple-error-summary" role="alert">{t.errors.summary}</p>}
        {direct === "failed" && <p className="brief-simple-error" role="alert">{t.failed} <a href={`tel:${site.phoneIntl}`} dir="ltr"><Phone size={14} aria-hidden="true"/> {site.phoneIntl}</a></p>}
        <p className="brief-simple-hint">{t.sideNote}</p>
        {opened && <p className="brief-simple-notice" role="status">{t.opened}</p>}
      </form>}
    </div>
  </div></section>;
}
