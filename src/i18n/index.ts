import fa, { type Dictionary } from "./dictionaries/fa";
import en from "./dictionaries/en";
import fr from "./dictionaries/fr";
import ar from "./dictionaries/ar";
import type { Locale } from "./config";

export type { Dictionary };
export * from "./config";

const dictionaries: Record<Locale, Dictionary> = { fa, en, fr, ar };
export const getDictionary = (lang: Locale): Dictionary => dictionaries[lang];
