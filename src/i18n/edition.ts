import { localeMeta, localePath, type Locale } from "./config";

/**
 * The language this copy of the pages is written in. The pages under src/app/(fa) and the parts they use are written
 * once, in Persian; scripts/translate-app.mjs writes the same files in the other languages (src/app/en, fr, ar and
 * src/editions), and there this line names that language. Texts are translated by the script; everything else that
 * depends on the language (links, numbers, direction) goes through this file.
 */
export const LANG = "fa" as Locale;

export const DIR = localeMeta[LANG].dir;
export const LTR = DIR === "ltr";
export const { bcp47: BCP47, og: OG } = localeMeta[LANG];

/** The address of a page in this language: to("/demo/") is /demo/ or /en/demo/. */
export const to = (path: string) => localePath(LANG, path);

/** How numbers and dates are written. */
export const NUMBERS = { fa: "fa-IR", en: "en-US", fr: "fr-FR", ar: "ar-EG" }[LANG];
export const nr = (n: number) => n.toLocaleString(NUMBERS);
export const percent = (n: number) => (n / 100).toLocaleString(NUMBERS, { style: "percent" });
/** Between "website design" and the kind of business: Persian just puts them side by side. */
export const BETWEEN = { fa: " ", en: ": ", fr: " : ", ar: ": " }[LANG];
/** Joins names in a sentence. */
export const listed = (names: readonly string[]) => names.join(LTR ? ", " : "، ");
