import type { Locale } from "@/i18n/config";

/** Woodzy Home: the owner's own online furniture shop, shown next to the live projects.
 *  Only what the shop says about itself belongs here. */
export const woodzy: {
  name: string; url: string; host: string;
  /** Short note after the name in the list of live sites at the top of the home page. */
  note: Record<Locale, string>;
  /** What it is, for search and AI engines. */
  kind: Record<Locale, string>;
} = {
  name: "Woodzy Home",
  url: "https://woodzyhome.ir/",
  host: "woodzyhome.ir",
  note: { fa: "فروشگاه مبلمان چوبی", en: "wooden furniture shop", fr: "boutique de meubles en bois", ar: "متجر أثاث خشبي" },
  kind: { fa: "فروشگاه آنلاین مبلمان چوبی، آماده یا ساخت سفارشی", en: "Online shop for wooden furniture, ready to buy or made to order", fr: "Boutique en ligne de meubles en bois, prêts à l’achat ou sur mesure", ar: "متجر إلكتروني للأثاث الخشبي، جاهز أو حسب الطلب" },
};
