/** The ten kinds of business in the demo builder (the slugs of src/lib/demos.ts): how the order names each one, and the made-up name its sample carries. */
export type Business = "restaurant" | "clinic" | "shop" | "realestate" | "hotel" | "fitness" | "beauty" | "law" | "interior" | "education";

export const businesses: Record<Business, { label: string; name: string }> = {
  restaurant: { label: "رستوران و کافه", name: "ترنج" },
  clinic: { label: "کلینیک و سلامت", name: "کلینیک سوسن" },
  shop: { label: "فروشگاه آنلاین", name: "آبسنگ" },
  realestate: { label: "املاک و مشاوره", name: "بام‌نگار" },
  hotel: { label: "هتل و اقامتگاه", name: "بادگیر" },
  fitness: { label: "باشگاه و مربیگری", name: "تمپو" },
  beauty: { label: "سالن زیبایی و اسپا", name: "ماه‌بانو" },
  law: { label: "دفتر وکالت", name: "دادآور" },
  interior: { label: "طراحی داخلی", name: "کاشانه" },
  education: { label: "آموزشگاه و آموزش آنلاین", name: "پویش" },
};

export const businessOrder = Object.keys(businesses) as Business[];
