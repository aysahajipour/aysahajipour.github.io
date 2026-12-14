import type { Locale } from "@/i18n";
import { testimonials } from "@/lib/testimonials";
import "./starter-packages.css";

const copy: Record<Locale, { label: string; titleA: string; titleB: string; project: string }> = {
  fa: { label: "— نظر مشتری‌ها", titleA: "از زبان", titleB: "کسانی که با هم کار کردیم.", project: "پروژه" },
  en: { label: "— Client words", titleA: "In the words of", titleB: "the people I’ve worked with.", project: "Project" },
  fr: { label: "— Avis clients", titleA: "Ce qu’en disent", titleB: "mes clients.", project: "Projet" },
  ar: { label: "— آراء العملاء", titleA: "بكلمات", titleB: "من عملت معهم.", project: "المشروع" },
};

/** Real client testimonials only. Renders nothing while the list is empty. */
export default function Testimonials({ lang, kicker }: { lang: Locale; kicker: string }) {
  if (testimonials.length === 0) return null;
  const t = copy[lang];
  return <section className="v2-testimonials" id="testimonials" aria-labelledby="testimonials-title"><div className="v2-wrap">
    <div className="v2-section-label"><span aria-hidden="true">{kicker}</span><span>{t.label}</span></div>
    <h2 id="testimonials-title">{t.titleA} <em>{t.titleB}</em></h2>
    <div className="v2-testimonials-grid">{testimonials.map((x, i) => <figure key={i} className="v2-testimonial">
      <blockquote lang={x.quoteLang} dir={x.quoteLang === "fa" || x.quoteLang === "ar" ? "rtl" : "ltr"}>“{x.quote}”</blockquote>
      <figcaption>{x.name && <strong>{x.name}</strong>}{x.role}{x.project && <> · {t.project}: {x.url ? <a href={x.url} target="_blank" rel="noopener noreferrer">{x.project}</a> : x.project}</>}</figcaption>
    </figure>)}</div>
  </div></section>;
}
