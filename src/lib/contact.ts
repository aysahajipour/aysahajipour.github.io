const latinDigits = (v: string) => v.replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660));

/** True for something a reply can be sent to: an email, a complete phone number or a messenger id. */
export function contactOk(value: string): boolean {
  const v = latinDigits(value).trim();
  if (/[^\s@]+@[^\s@]+\.[^\s@]{2,}/.test(v)) return true;
  if (/(^|\s)@[a-z][\w.]{3,}/i.test(v) || /\bt\.me\/\w{4,}/i.test(v)) return true;
  const digits = v.replace(/\D/g, "");
  if (digits) {
    // Iranian numbers have a fixed length, so a missing digit can be caught here.
    if (/^09/.test(digits)) return digits.length === 11;
    if (/^(98|0098)9/.test(digits)) return digits.replace(/^00/, "").length === 12;
    if (/^9/.test(digits) && !v.includes("+")) return digits.length === 10;
    if (digits.length >= 8 && digits.length <= 15) return true;
  }
  return /^[a-z][\w.]{4,}$/i.test(v) && /[a-z]{3}/i.test(v);
}
