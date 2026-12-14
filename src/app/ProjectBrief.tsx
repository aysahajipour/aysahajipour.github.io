"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Mail, MessageCircle, Sparkles } from "lucide-react";
import { site } from "@/lib/site";
import { requestedTechOptions } from "@/lib/tech";
import BriefOptionPicker, { type BriefOption } from "./BriefOptionPicker";
import type { Dictionary, Locale } from "@/i18n";
import { localeMeta } from "@/i18n/config";
import fa from "@/i18n/dictionaries/fa";
import "./project-brief.css";
import "./project-brief-v2.css";
import "./brief-option-picker.css";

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
  const line = (label: string, value: string) => `${label}: ${value}`;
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

  return <section className={demoSummary ? "project-brief demo-project-brief" : "project-brief"} id={demoSummary ? "request" : "project-brief"} aria-labelledby="brief-title"><div className="v2-wrap project-brief-wrap">
    <div className="v2-section-label"><span>09 / START A PROJECT</span><span>{t.label}</span></div>
    <div className="project-brief-grid"><div className="project-brief-copy"><div className="project-brief-icon"><Sparkles size={22}/></div><h2 id="brief-title">{demoSummary ? <>{t.demoTitleA} <em>{t.demoTitleB}</em></> : <>{t.titleA} <em>{t.titleB}</em></>}</h2><p>{t.intro}</p><div className="project-brief-steps">{t.stepNames.map((name, i) => <span key={name}><b>0{i + 1}</b> {name}</span>)}</div><p className="brief-side-note">{demoSummary ? t.demoSideNote : t.sideNote}</p></div>
      <form ref={formRef} className="project-brief-form" onSubmit={send}>
        <fieldset className="brief-group"><legend><span>01</span> {t.legends[0]}</legend>
          <BriefOptionPicker name="project-type" title={t.projectTypeTitle} pickOne={t.pickOne} value={projectType} options={projectOptions} onChange={setProjectType} variant="project"/>
          <div className="brief-fields-two brief-business-fields">
            <div><label htmlFor="brief-business">{t.business} <small>{t.optional}</small></label><input id="brief-business" value={business} onChange={e => setBusiness(e.target.value)} maxLength={70} placeholder={t.businessPlaceholder}/></div>
            <div><label htmlFor="brief-industry">{t.industry} <small>{t.optional}</small></label><input id="brief-industry" value={industry} onChange={e => setIndustry(e.target.value)} maxLength={70} placeholder={t.industryPlaceholder}/></div>
            <div><label htmlFor="brief-url">{t.existingUrl} <small>{t.ifAny}</small></label><input id="brief-url" type="url" value={existingUrl} onChange={e => setExistingUrl(e.target.value)} maxLength={180} dir="ltr" placeholder="https://example.com"/></div>
          </div>
        </fieldset>
        <fieldset className="brief-group brief-goals"><legend><span>02</span> {t.legends[1]}</legend><label htmlFor="brief-goal">{t.goal}</label><textarea id="brief-goal" required minLength={10} maxLength={500} rows={3} value={goal} onChange={e => setGoal(e.target.value)} placeholder={t.goalPlaceholder}/><div className="brief-choice-group"><strong>{t.featuresTitle} <small>{t.optional}</small></strong><div className="project-priorities">{t.features.map(item => <button type="button" key={item} aria-pressed={selectedFeatures.includes(item)} className={selectedFeatures.includes(item) ? "selected" : ""} onClick={() => toggle(item, selectedFeatures, setSelectedFeatures)}>{selectedFeatures.includes(item) && <Check size={13}/>} {item}</button>)}</div></div></fieldset>
        <fieldset className="brief-group brief-scope"><legend><span>03</span> {t.legends[2]}</legend>
          <div className="brief-picker-grid">
            <BriefOptionPicker name="pages" title={t.pagesTitle} pickOne={t.pickOne} value={pages} options={pageOptions} onChange={setPages}/>
            <BriefOptionPicker name="timeline" title={t.timelineTitle} pickOne={t.pickOne} value={timeline} options={timelineOptions} onChange={setTimeline}/>
            <BriefOptionPicker name="budget" title={t.budgetTitle} pickOne={t.pickOne} value={budget} options={budgetOptions} onChange={setBudget}/>
          </div>
        </fieldset>
        <details className="brief-extras"><summary>{t.extras} <small>{t.extrasHint}</small></summary><div className="brief-extras-content"><div className="brief-extra-field"><label htmlFor="brief-notes">{t.notes}</label><textarea id="brief-notes" maxLength={700} rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder={t.notesPlaceholder}/></div><div className="brief-extra-field brief-extra-tech"><strong>{t.techTitle}</strong><div className="project-priorities brief-tech-options">{requestedTechOptions.map(item => <button type="button" key={item} aria-pressed={selectedTech.includes(item)} className={selectedTech.includes(item) ? "selected" : ""} onClick={() => toggle(item, selectedTech, setSelectedTech)}>{item}</button>)}</div></div></div></details>
        <fieldset className="brief-group"><legend><span>04</span> {t.legends[3]}</legend>
          <div className="brief-fields-two"><div><label htmlFor="brief-name">{t.name}</label><input id="brief-name" required minLength={2} maxLength={70} value={name} onChange={e => setName(e.target.value)} placeholder={t.namePlaceholder} autoComplete="name"/></div><div><label htmlFor="brief-contact">{t.contact}</label><input id="brief-contact" required minLength={5} maxLength={100} value={contact} onChange={e => setContact(e.target.value)} placeholder={t.contactPlaceholder}/></div></div>
          <BriefOptionPicker name="contact-method" title={t.contactMethodTitle} pickOne={t.pickOne} value={contactMethod} options={contactOptions} onChange={setContactMethod} variant="contact"/>
        </fieldset>
        <div className="project-brief-actions"><button type="submit">{t.sendWhatsapp} <MessageCircle size={18}/></button><button type="button" className="brief-email-action" onClick={sendEmail}>{t.sendEmail} <Mail size={16}/></button></div>
        {opened && <p className="project-brief-notice">{t.opened}</p>}
        <p className="project-brief-privacy">{t.privacy}</p>
      </form></div>
  </div></section>;
}
