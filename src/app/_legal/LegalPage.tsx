import type { Metadata } from "next";
import Link from "next/link";
import { graph } from "@/lib/seo";
import { site } from "@/lib/site";
import { getDictionary, languageAlternates, localeMeta, localePath, type Locale } from "@/i18n";
import { legal, legalUi, type LegalKind } from "./content";
import LanguageSwitcher from "../LanguageSwitcher";
import ThemeToggle from "../ThemeToggle";
import "./legal.css";

export function legalMetadata(kind: LegalKind, lang: Locale): Metadata {
  const doc = legal[kind][lang];
  const path = `/${kind}/`;
  return {
    title: doc.metaTitle,
    description: doc.description,
    alternates: { canonical: localePath(lang, path), languages: languageAlternates(path) },
    openGraph: { type: "website", locale: localeMeta[lang].og, url: localePath(lang, path), title: doc.title, description: doc.description, images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
  };
}

export default function LegalPage({ kind, lang = "fa" }: { kind: LegalKind; lang?: Locale }) {
  const doc = legal[kind][lang];
  const ui = legalUi[lang];
  const url = `${site.url}${localePath(lang, `/${kind}/`)}`;
  const jsonLd = graph(
    { "@type": "WebPage", "@id": `${url}#page`, url, name: doc.title, description: doc.description, inLanguage: localeMeta[lang].bcp47 },
    { "@type": "BreadcrumbList", itemListElement: [[site.shortName, localePath(lang, "/")], [doc.title, localePath(lang, `/${kind}/`)]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${site.url}${path}` })) },
  );
  return (
    <main className="legal" dir={localeMeta[lang].dir} lang={localeMeta[lang].bcp47}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }}/>
      <div className="legal-top"><Link prefetch={false} href={localePath(lang, "/")} className="legal-brand" aria-label="limestack.dev"><i aria-hidden="true">&lt;/&gt;</i><span>limestack<b>.dev</b></span></Link><span className="legal-tools"><LanguageSwitcher lang={lang} path={`/${kind}/`} label={getDictionary(lang).common.chooseLanguage}/><ThemeToggle lang={lang}/></span></div>
      <nav aria-label={ui.home}>
        <Link prefetch={false} href={localePath(lang, "/")}>{ui.home}</Link>
        <Link prefetch={false} href={localePath(lang, "/privacy/")} aria-current={kind === "privacy" ? "page" : undefined}>{ui.privacy}</Link>
        <Link prefetch={false} href={localePath(lang, "/terms/")} aria-current={kind === "terms" ? "page" : undefined}>{ui.terms}</Link>
      </nav>
      <h1>{doc.title}</h1>
      <p className="legal-meta">{ui.updated}</p>
      <p>{doc.intro}</p>
      {doc.blocks.map(b => <section key={b.h}>
        <h2>{b.h}</h2>
        {b.p && <p>{b.p}</p>}
        {b.ul && <ul>{b.ul.map(li => <li key={li}>{li}</li>)}</ul>}
      </section>)}
      <h2>{ui.contactTitle}</h2>
      <p>{ui.contactA} <a href={`mailto:${site.email}`}>{site.email}</a>{ui.contactB ? ` ${ui.contactB}` : "."}</p>
    </main>
  );
}
