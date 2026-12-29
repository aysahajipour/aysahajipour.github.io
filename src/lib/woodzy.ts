import type { Locale } from "@/i18n/config";

/** Woodzy Home: the owner's own online furniture shop, shown next to the live projects.
 *  Only what the shop says about itself belongs here. */
export const woodzy: {
  name: string; url: string; host: string;
  /** Short note after the name in the list of live sites at the top of the home page. */
  note: Record<Locale, string>;
  /** What it is, for search and AI engines. */
  kind: Record<Locale, string>;
  /** The card in the projects section. The pictures, public/work/woodzyhome-*, are the shop's own: its opening, and the table that turns there. */
  card: Record<Locale, { text: string; offers: string[]; cta: string }>;
} = {
  name: "Woodzy Home",
  url: "https://woodzyhome.ir/",
  host: "woodzyhome.ir",
  note: { fa: "فروشگاه مبلمان چوبی", en: "wooden furniture shop", fr: "boutique de meubles en bois", ar: "متجر أثاث خشبي" },
  kind: { fa: "فروشگاه آنلاین مبلمان چوبی، آماده یا ساخت سفارشی", en: "Online shop for wooden furniture, ready to buy or made to order", fr: "Boutique en ligne de meubles en bois, prêts à l’achat ou sur mesure", ar: "متجر إلكتروني للأثاث الخشبي، جاهز أو حسب الطلب" },
  card: {
    fa: { text: "فروشگاه آنلاین میز، کنسول و مبلمان چوبی. مشتری محصول را از همه طرف می‌چرخاند، رنگ چوبش را عوض می‌کند و با اندازه‌ی دلخواه سفارش می‌دهد.", offers: ["چرخش ۳۶۰ درجه", "انتخاب رنگ چوب", "اندازه‌ی دلخواه", "خرید آنلاین"], cta: "باز کردن فروشگاه" },
    en: { text: "An online shop for wooden tables, consoles and furniture. Customers turn a piece all the way round, change its wood colour and order it in their own size. The shop is in Persian.", offers: ["360° view", "Wood colours", "Made to size", "Online shop"], cta: "Open the shop" },
    fr: { text: "Une boutique en ligne de tables, consoles et meubles en bois. On fait tourner le meuble, on change la couleur du bois et on le commande à ses dimensions. La boutique est en persan.", offers: ["Vue à 360°", "Couleurs du bois", "Sur mesure", "Boutique en ligne"], cta: "Ouvrir la boutique" },
    ar: { text: "متجر إلكتروني للطاولات والكونسولات والأثاث الخشبي. يدير الزبون القطعة من كل الجهات، ويغيّر لون الخشب، ويطلبها بالمقاس الذي يريده. المتجر باللغة الفارسية.", offers: ["عرض 360 درجة", "اختيار لون الخشب", "حسب المقاس", "متجر إلكتروني"], cta: "فتح المتجر" },
  },
};
