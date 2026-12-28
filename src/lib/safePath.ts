/** Only same-site demo pages may be returned to (no open redirect). */
export function safeDemoPath(value: string | null | undefined): string | null {
  if (!value || value.length > 1500) return null;
  if (!/^\/(((en|fr|ar)\/)?(demo\/|demo\?|demo$)|showcase\/[a-z-]+\/)/.test(value)) return null;
  if (value.includes("//") || value.includes("\\") || /(^|\/)(\.|%2e){1,2}(\/|$)/i.test(value.split(/[?#]/)[0]) || /[\u0000-\u001f]/.test(value)) return null;
  return value;
}
