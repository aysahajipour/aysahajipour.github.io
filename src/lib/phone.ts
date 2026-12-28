/** Persian/Arabic digits → ASCII, so tel: links and admin search work. */
export const normalizeDigits = (v: string) => v.replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660));
/** Empty is fine (phone is optional); otherwise an Iranian mobile or an international number. */
export const phoneOk = (v: string) => !v || /^(\+98|0098|0)?9\d{9}$/.test(v.replace(/[\s-]/g, "")) || /^\+\d{8,15}$/.test(v.replace(/[\s-]/g, ""));
