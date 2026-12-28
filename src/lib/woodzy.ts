import type { Locale } from "@/i18n/config";

/** Woodzy Home: the owner's own online furniture shop, shown next to the live projects and in a banner on the home page.
 *  Only what the shop says about itself belongs here. */
export const woodzy: {
  name: string; url: string; host: string;
  /** Short note after the name in the list of live sites at the top of the home page. */
  note: Record<Locale, string>;
  banner: Record<Locale, { kind: string; title: string; text: string; cta: string }>;
} = {
  name: "Woodzy Home",
  url: "https://woodzyhome.ir/",
  host: "woodzyhome.ir",
  note: { fa: "فروشگاه مبلمان چوبی", en: "wooden furniture shop", fr: "boutique de meubles en bois", ar: "متجر أثاث خشبي" },
  banner: {
    fa: { kind: "فروشگاه آنلاین مبلمان چوبی", title: "خانه‌ات را با چوب گرم کن", text: "میز، کنسول و مبلمان چوبی؛ آماده‌ی خرید، یا ساخت سفارشی با ابعاد، چوب و رنگ دلخواه خودت.", cta: "دیدن محصولات" },
    en: { kind: "Online wooden furniture shop", title: "Warm up your home with wood", text: "Tables, consoles and wooden furniture, ready to buy or made to your own size, wood and colour. The shop is in Persian.", cta: "Visit the shop" },
    fr: { kind: "Boutique en ligne de meubles en bois", title: "Réchauffez votre maison avec le bois", text: "Tables, consoles et meubles en bois, prêts à l’achat ou faits à vos dimensions, dans le bois et la couleur de votre choix. La boutique est en persan.", cta: "Voir la boutique" },
    ar: { kind: "متجر إلكتروني للأثاث الخشبي", title: "أضف دفء الخشب إلى منزلك", text: "طاولات وكونسولات وأثاث خشبي جاهز للشراء، أو يُصنع حسب الأبعاد والخشب واللون الذي تختاره. المتجر باللغة الفارسية.", cta: "زيارة المتجر" },
  },
};
