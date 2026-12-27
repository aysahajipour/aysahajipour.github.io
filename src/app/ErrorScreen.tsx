"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";

const words: Record<Locale, { title: string; body: string; again: string; home: string }> = {
  fa: { title: "این صفحه درست باز نشد", body: "یک بار دیگر امتحان کن. اگر باز هم نشد، به صفحه‌ی اصلی برگرد؛ چیزی که قبلاً ذخیره شده سر جایش است.", again: "تلاش دوباره", home: "صفحه‌ی اصلی" },
  en: { title: "This page did not open properly", body: "Please try once more. If it happens again, go back to the home page; anything already saved is still there.", again: "Try again", home: "Home page" },
  fr: { title: "Cette page ne s’est pas ouverte correctement", body: "Réessayez. Si le problème persiste, revenez à l’accueil ; ce qui a été enregistré est conservé.", again: "Réessayer", home: "Accueil" },
  ar: { title: "لم تُفتح هذه الصفحة كما يجب", body: "حاول مرة أخرى. إذا تكرر ذلك فعد إلى الصفحة الرئيسية؛ كل ما حُفظ سابقًا ما زال موجودًا.", again: "حاول مرة أخرى", home: "الصفحة الرئيسية" },
};

/** Every deploy renames the script files and removes the old ones, so a tab that was open during a deploy can ask for a file that is gone. */
const missingFile = (error: unknown) => /ChunkLoadError|Loading chunk|Failed to load chunk|dynamically imported module|Importing a module script failed/i.test(error instanceof Error ? `${error.name} ${error.message}` : String(error));
const RELOADED_KEY = "aysa-reloaded-at";

/** Shown instead of a blank page when something on it fails. Rendering again cannot bring back a missing file, so
 *  that case loads the page afresh by itself (at most once a minute), and "try again" always does a full load. */
export default function ErrorScreen({ error }: { error: unknown }) {
  useEffect(() => {
    if (!missingFile(error)) return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(RELOADED_KEY)) < 60000) return;
      sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
    } catch { return; } // without the marker it could reload forever
    window.location.reload();
  }, [error]);
  const lang = (/^\/(en|fr|ar)(\/|$)/.exec(usePathname() || "/")?.[1] ?? "fa") as Locale;
  const t = words[lang];
  const button = { display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 22px", borderRadius: 12, border: "1px solid #5ad7ff", font: "inherit", fontWeight: 800, cursor: "pointer" };
  return <main style={{ display: "grid", placeContent: "center", justifyItems: "center", gap: 16, minHeight: "90vh", padding: 24, textAlign: "center", background: "#0d0e1a", color: "#e6edf3", lineHeight: 1.9 }}>
    <h1 style={{ margin: 0, fontSize: 26 }}>{t.title}</h1>
    <p style={{ margin: 0, maxWidth: 460, color: "#aab4bf" }}>{t.body}</p>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
      <button type="button" onClick={() => window.location.reload()} style={{ ...button, background: "#5ad7ff", color: "#0d0e1a" }}>{t.again}</button>
      <a href={lang === "fa" ? "/" : `/${lang}/`} style={{ ...button, background: "transparent", color: "#e6edf3" }}>{t.home}</a>
    </div>
  </main>;
}
