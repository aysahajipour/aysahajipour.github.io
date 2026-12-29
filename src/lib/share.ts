import type { Locale } from "@/i18n";

/** The picture messengers show for a link to the site, 1200×630, drawn once per language. */
export const sharePicture = (lang: Locale) => `/share/limestack-${lang}.jpg`;
