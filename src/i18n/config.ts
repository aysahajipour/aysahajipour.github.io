export const locales = ["fa", "en", "fr", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fa";
/** Locales that are served under a /{lang}/ prefix. Persian keeps the root URLs. */
export const prefixedLocales = locales.filter(l => l !== defaultLocale) as Exclude<Locale, "fa">[];

export const localeMeta: Record<Locale, { label: string; short: string; dir: "rtl" | "ltr"; og: string; bcp47: string; schemaName: string }> = {
  fa: { label: "فارسی", short: "FA", dir: "rtl", og: "fa_IR", bcp47: "fa-IR", schemaName: "Persian" },
  en: { label: "English", short: "EN", dir: "ltr", og: "en_US", bcp47: "en", schemaName: "English" },
  fr: { label: "Français", short: "FR", dir: "ltr", og: "fr_FR", bcp47: "fr", schemaName: "French" },
  ar: { label: "العربية", short: "AR", dir: "rtl", og: "ar_AR", bcp47: "ar", schemaName: "Arabic" },
};

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** Turns a locale-neutral path such as "/work/vitmeet/" into the URL for a locale. */
export function localePath(lang: Locale, path = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return lang === defaultLocale ? clean : `/${lang}${clean === "/" ? "/" : clean}`;
}

/** hreflang map for Next.js metadata `alternates.languages`. */
export function languageAlternates(path: string) {
  return {
    ...Object.fromEntries(locales.map(l => [localeMeta[l].bcp47, localePath(l, path)])),
    // International visitors (the target audience for x-default) get English.
    "x-default": localePath("en", path),
  };
}
