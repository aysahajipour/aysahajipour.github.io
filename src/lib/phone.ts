/** Persian/Arabic digits → ASCII, so tel: links and admin search work. */
export const normalizeDigits = (v: string) => v.replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660));
/** Empty is fine here (the caller decides whether a number is needed); otherwise an Iranian mobile or an international number. */
export const phoneOk = (v: string) => !v || /^(\+98|0098|0)?9\d{9}$/.test(v.replace(/[\s-]/g, "")) || /^\+\d{8,15}$/.test(v.replace(/[\s-]/g, ""));
/** The number as it is stored: Latin digits, no spaces or dashes. */
export const cleanPhone = (v: string) => normalizeDigits(v.trim()).replace(/[\s-]/g, "");
/** A number someone can really be reached on: not empty, and valid. */
export const realPhone = (v: string) => Boolean(cleanPhone(v)) && phoneOk(cleanPhone(v));
