import type { Locale } from "@/i18n/config";

/** Woodzy Home: the owner's own online furniture shop, shown among the live sites at the top of the home page.
 *  Only what the shop says about itself belongs here. */
export const woodzy: { name: string; url: string; note: Record<Locale, string> } = {
  name: "Woodzy Home",
  url: "https://woodzyhome.ir/",
  note: { fa: "فروشگاه مبلمان چوبی", en: "wooden furniture shop", fr: "meubles en bois", ar: "متجر أثاث خشبي" },
};
