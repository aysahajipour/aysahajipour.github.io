/** The name in the logo is the address the site is built for: limestack.ir once the site lives there, limestack.dev until then. */
export const brandEnd = /\/\/(www\.)?limestack\.ir$/.test(process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "") ? ".ir" : ".dev";
export const brandName = `limestack${brandEnd}`;
