import type { Locale } from "@/i18n/config";

/** Woodzy Home: the owner's own online furniture shop, shown next to the live projects.
 *  Only what the shop says about itself belongs here. */
export const woodzy: {
  name: string; url: string; host: string;
  /** Short note after the name in the list of live sites at the top of the home page. */
  note: Record<Locale, string>;
  /** What it is, for search and AI engines. */
  kind: Record<Locale, string>;
  /** The card in the projects section. The pictures, public/work/woodzyhome-*, are the shop's own pages: its opening, and its colour studio on a phone. */
  card: Record<Locale, { text: string; offers: string[]; cta: string }>;
} = {
  name: "Woodzy Home",
  url: "https://woodzyhome.ir/",
  host: "woodzyhome.ir",
  note: { fa: "فروشگاه مبلمان چوبی", en: "wooden furniture shop", fr: "boutique de meubles en bois", ar: "متجر أثاث خشبي" },
  kind: { fa: "فروشگاه آنلاین مبلمان چوبی، آماده یا ساخت سفارشی", en: "Online shop for wooden furniture, ready to buy or made to order", fr: "Boutique en ligne de meubles en bois, prêts à l’achat ou sur mesure", ar: "متجر إلكتروني للأثاث الخشبي، جاهز أو حسب الطلب" },
  card: {
    fa: { text: "فروشگاه آنلاین میز، کنسول و مبلمان چوبی. مشتری محصول آماده می‌خرد، یا ابعاد، چوب و رنگ دلخواهش را سفارش می‌دهد.", offers: ["میز و کنسول", "خرید آنلاین", "ساخت سفارشی"], cta: "باز کردن فروشگاه" },
    en: { text: "An online shop for wooden tables, consoles and furniture. Customers buy a ready piece, or order it in their own size, wood and colour. The shop is in Persian.", offers: ["Tables and consoles", "Online shop", "Made to order"], cta: "Open the shop" },
    fr: { text: "Une boutique en ligne de tables, consoles et meubles en bois. On achète une pièce prête, ou on la commande dans ses dimensions, son bois et sa couleur. La boutique est en persan.", offers: ["Tables et consoles", "Boutique en ligne", "Sur mesure"], cta: "Ouvrir la boutique" },
    ar: { text: "متجر إلكتروني للطاولات والكونسولات والأثاث الخشبي. يشتري الزبون قطعة جاهزة، أو يطلبها بالأبعاد والخشب واللون الذي يريده. المتجر باللغة الفارسية.", offers: ["طاولات وكونسولات", "متجر إلكتروني", "حسب الطلب"], cta: "فتح المتجر" },
  },
};
