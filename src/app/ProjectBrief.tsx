"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Mail, MessageCircle, Sparkles } from "lucide-react";
import { site } from "@/lib/site";
import { requestedTechOptions } from "@/lib/tech";
import BriefOptionPicker, { type BriefOption } from "./BriefOptionPicker";
import type { Dictionary, Locale } from "@/i18n";
import { localeMeta } from "@/i18n/config";
import fa from "@/i18n/dictionaries/fa";
import "./brief-simple.css";

const projectMarkers = ["WWW", "BAG", "FIT", "APP", "R2", "?"];
const pageMarkers = ["?", "01", "04", "08+"];
const timelineMarkers = ["?", "NOW", "1M", "3M", "..."];
const contactMarkers = ["WA", "TEL", "@", "TG"];
const toOptions = (labels: readonly string[], markers: readonly string[]): BriefOption[] => labels.map((label, i) => ({ value: label, label, marker: markers[i] }));
const emptyTech: string[] = [];

export default function ProjectBrief({ demoSummary, initialSelectedTech = emptyTech, t = fa.brief, lang = "fa" }: { demoSummary?: string; initialSelectedTech?: string[]; t?: Dictionary["brief"]; lang?: Locale }) {
  const projectOptions: BriefOption[] = t.projectTypes.map((o, i) => ({ value: o.label, label: o.label, detail: o.detail, marker: projectMarkers[i] }));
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
  const isDemo = Boolean(demoSummary);

  useEffect(() => { if (isDemo) setSelectedTech(initialSelectedTech); }, [isDemo, initialSelectedTech]);

  const sep = t.listSeparator;
  const colon = lang === "fr" ? "\u00a0: " : ": ";
  const line = (label: string, value: string) => `${label}${colon}${value}`;
  const message = [
    m.greeting,
    `\n— ${m.business} —`,
    line(m.projectType, projectType),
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
  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current?.reportValidity()) return;
    const whatsappLink = new URL(site.whatsapp);
    whatsappLink.searchParams.set("text", message);
    window.open(whatsappLink.toString(), "_blank", "noopener,noreferrer");
    setOpened(true);
  }
  function sendEmail() {
    if (!formRef.current?.reportValidity()) return;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(message)}`;
    setOpened(true);
  }

  const isFirstChoice = (value: string, options: readonly string[]) => value === options[0];
  const extrasCount = [business, industry, existingUrl, notes].filter(v => v.trim()).length + selectedFeatures.length + selectedTech.length
    + [!isFirstChoice(pages, t.pages), !isFirstChoice(timeline, t.timelines), !isFirstChoice(budget, t.budgets), !isFirstChoice(contactMethod, t.contactMethods)].filter(Boolean).length;

  return <section className={demoSummary ? "project-brief brief-simple demo-project-brief" : "project-brief brief-simple"} id={demoSummary ? "request" : "project-brief"} aria-labelledby="brief-title"><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">START A PROJECT</span><span>{t.label}</span></div>
    <div className="brief-simple-grid">
      <div className="brief-simple-copy">
        <h2 id="brief-title">{demoSummary ? <>{t.demoTitleA} <em>{t.demoTitleB}</em></> : <>{t.titleA} <em>{t.titleB}</em></>}</h2>
        <p>{t.intro}</p>
        <ol className="brief-simple-how">{t.stepNames.map((step, i) => <li key={step}><b aria-hidden="true">{i + 1}</b><span>{step}</span></li>)}</ol>
        <p className="brief-simple-privacy"><Sparkles size={15} aria-hidden="true"/> {demoSummary ? t.demoSideNote : t.privacy}</p>
      </div>
      <form ref={formRef} className="brief-simple-form" onSubmit={send} noValidate={false}>
        <BriefOptionPicker name="project-type" title={t.projectTypeTitle} value={projectType} options={projectOptions} onChange={setProjectType} variant="project" pickOne={t.pickOne}/>
        <div className="brief-simple-field">
          <label htmlFor="brief-goal">{t.goal}</label>
          <textarea id="brief-goal" required minLength={10} maxLength={500} rows={3} value={goal} onChange={e => setGoal(e.target.value)} placeholder={t.goalPlaceholder}/>
        </div>
        <div className="brief-simple-two">
          <div className="brief-simple-field"><label htmlFor="brief-name">{t.name}</label><input id="brief-name" required minLength={2} maxLength={70} value={name} onChange={e => setName(e.target.value)} placeholder={t.namePlaceholder} autoComplete="name"/></div>
          <div className="brief-simple-field"><label htmlFor="brief-contact">{t.contact}</label><input id="brief-contact" required minLength={5} maxLength={100} value={contact} onChange={e => setContact(e.target.value)} placeholder={t.contactPlaceholder} autoComplete="tel" dir="auto"/></div>
        </div>
        <details className="brief-simple-more">
          <summary><span>{t.extras}</span> <small>{extrasCount ? `✓ ${extrasCount}` : t.extrasHint}</small></summary>
          <div className="brief-simple-more-body">
            <div className="brief-simple-two">
              <div className="brief-simple-field"><label htmlFor="brief-business">{t.business}</label><input id="brief-business" value={business} onChange={e => setBusiness(e.target.value)} maxLength={70} placeholder={t.businessPlaceholder} autoComplete="organization"/></div>
              <div className="brief-simple-field"><label htmlFor="brief-url">{t.existingUrl}</label><input id="brief-url" type="url" value={existingUrl} onChange={e => setExistingUrl(e.target.value)} maxLength={180} dir="ltr" placeholder="https://example.com"/></div>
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
          <button type="submit" className="brief-simple-send">{t.sendWhatsapp} <MessageCircle size={18} aria-hidden="true"/></button>
          <button type="button" className="brief-simple-email" onClick={sendEmail}>{t.sendEmail} <Mail size={16} aria-hidden="true"/></button>
        </div>
        <p className="brief-simple-hint">{t.sideNote}</p>
        {opened && <p className="brief-simple-notice" role="status">{t.opened}</p>}
      </form>
    </div>
  </div></section>;
}
