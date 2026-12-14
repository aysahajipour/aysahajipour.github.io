/**
 * Client testimonials. Only real quotes, with the client's permission.
 * The section stays hidden while this list is empty.
 *
 * To add one, append an entry such as:
 *   { quote: "…", quoteLang: "fa", name: "Full name", role: "Role, Company", project: "AsllMarket", url: "https://…" }
 * `name` can be omitted if the client prefers to stay anonymous.
 */
export type Testimonial = {
  quote: string;
  /** BCP 47 language of the quote as written, e.g. "fa" or "en". */
  quoteLang: string;
  name?: string;
  role: string;
  project?: string;
  url?: string;
};

export const testimonials: Testimonial[] = [];
