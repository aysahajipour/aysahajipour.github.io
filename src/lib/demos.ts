/** The sample sites in public/showcase: what each one is for, in one plain sentence. The slug is also the id in the demo builder. */
export const demos = [
  { slug: "restaurant", name: "رستوران و کافه", does: "مشتری منو را می‌بیند و میز رزرو می‌کند." },
  { slug: "clinic", name: "کلینیک و مطب", does: "بیمار پزشک را انتخاب می‌کند و نوبت می‌گیرد." },
  { slug: "shop", name: "فروشگاه", does: "مشتری محصول را می‌بیند و آنلاین می‌خرد." },
  { slug: "beauty", name: "سالن زیبایی", does: "مشتری خدمت و متخصص را انتخاب می‌کند و نوبت می‌گیرد." },
  { slug: "realestate", name: "املاک", does: "خریدار ملک‌ها را می‌گردد و وقت بازدید می‌گیرد." },
  { slug: "education", name: "آموزشگاه", does: "هنرجو تعیین سطح می‌شود و در دوره ثبت‌نام می‌کند." },
  { slug: "hotel", name: "هتل و اقامتگاه", does: "مسافر تاریخ و اتاق را انتخاب می‌کند و رزرو می‌کند." },
  { slug: "fitness", name: "باشگاه و مربی", does: "شاگرد برنامه‌ی مناسبش را پیدا می‌کند و شروع می‌کند." },
  { slug: "law", name: "دفتر وکالت", does: "موکل موضوعش را می‌گوید و وقت مشاوره می‌گیرد." },
  { slug: "interior", name: "طراحی داخلی", does: "مشتری نمونه‌کارها را می‌بیند و هزینه را برآورد می‌کند." },
] as const;

export const demoBySlug = (slug: string) => demos.find(d => d.slug === slug);
export const demoShot = (slug: string) => `/showcase/previews/${slug}.webp`;
export const demoSite = (slug: string) => `/showcase/${slug}/index.html`;
