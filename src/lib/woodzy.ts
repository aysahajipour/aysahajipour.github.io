import type { Locale } from "@/i18n/config";

/** Woodzy Home: the owner's own online furniture shop, shown among the live sites at the top of the home page.
 *  Only what the shop says about itself belongs here. */
export const woodzy: { name: string; url: string; note: Record<Locale, string> } = {
  name: "Woodzy Home",
  url: "https://woodzyhome.ir/",
  note: { fa: "کنسول، میز و دکور چوبی", en: "wooden consoles and tables", fr: "meubles en bois", ar: "كونسولات وطاولات خشبية" },
};
