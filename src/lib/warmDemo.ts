import { demoGateEnabled, hasDemoSession, supabaseSessionKey } from "./demoAccess";
import { demoSite, sampleFolder } from "./demos";
import { supabaseAnonKey, supabaseUrl } from "./panel/backend";

/** Same name as in public/showcase/loader.js, which reads what is stored here. */
const STORE = "sample-sites";
const warmed = new Set<string>();

type Net = { saveData?: boolean; effectiveType?: string };
/** Nothing is fetched ahead for people who save data or are on a very slow line: it would delay what they look at. */
export function mayFetchAhead() {
  const net = (navigator as Navigator & { connection?: Net }).connection;
  return !net?.saveData && !/2g/.test(net?.effectiveType ?? "");
}

/** Pictures the visitor may never ask for are fetched ahead only where they cost next to nothing. */
export function fastLine() {
  const type = (navigator as Navigator & { connection?: Net }).connection?.effectiveType;
  return !type || type === "4g";
}

/**
 * Gets a sample site ready before it is opened: its page, styles, fonts and first picture for everyone, and for
 * signed-in visitors the site itself, which otherwise has to come from Supabase after the click.
 */
export async function warmDemo(slug: string) {
  if (warmed.has(slug) || !mayFetchAhead()) return;
  warmed.add(slug);
  try {
    const page = new URL(demoSite(slug), location.href);
    const res = await fetch(page);
    if (!res.ok) return;
    const doc = new DOMParser().parseFromString(await res.text(), "text/html");
    const member = demoGateEnabled && hasDemoSession();
    const file = doc.documentElement.dataset.demoFile;
    const files: Promise<unknown>[] = [];
    doc.querySelectorAll<HTMLLinkElement>("link[rel=stylesheet]").forEach(l => files.push(ahead(l, page)));
    if (!demoGateEnabled || member) {
      if (member && file) files.push(keep(slug, file));
      doc.querySelectorAll<HTMLLinkElement>("link[rel=preload][as=font]").forEach(l => {
        // Asked for as a font: browsers do not reuse a file from the cache that was fetched another way.
        files.push(new FontFace("sample-site", `url("${new URL(l.getAttribute("href") ?? "", page).pathname}")`).load());
      });
    }
    // The first picture, in the same size the page will pick. Signed-out visitors see it behind the sign-up card.
    doc.querySelectorAll<HTMLLinkElement>("link[rel=preload][as=image]").forEach(l => {
      const img = new Image();
      const full = (list: string) => list.split(",").map(part => { const [src, width] = part.trim().split(/\s+/); return `${new URL(src, page).pathname} ${width ?? ""}`; }).join(", ");
      img.sizes = l.getAttribute("imagesizes") ?? "";
      const set = l.getAttribute("imagesrcset");
      if (set) img.srcset = full(set); else img.src = new URL(l.getAttribute("href") ?? "", page).pathname;
    });
    await Promise.allSettled(files);
  } catch { /* only a head start: the page itself loads as usual */ }
}

/** A plain request fills the browser's cache; unlike a prefetch link it also works in Safari. */
const ahead = async (link: HTMLLinkElement, page: URL) => (await fetch(new URL(link.getAttribute("href") ?? "", page))).blob();

/** Downloads the sealed site with the visitor's own token into this browser's cache; the loader looks there first. */
async function keep(slug: string, file: string) {
  if (!("caches" in window)) return;
  const store = await caches.open(STORE);
  const folder = `/showcase/${sampleFolder(slug)}/`, key = folder + file;
  if (await store.match(key)) return;
  const session = JSON.parse(localStorage.getItem(supabaseSessionKey) || "null") as { access_token?: string; expires_at?: number } | null;
  // A token that ran out is renewed by the page that opens the site, not here.
  if (!session?.access_token || (session.expires_at ?? 0) * 1000 < Date.now() + 30000) return;
  const res = await fetch(`${supabaseUrl}/storage/v1/object/authenticated/demos/${encodeURIComponent(file)}`, { headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${session.access_token}` } });
  if (!res.ok) return;
  const html = await res.text();
  for (const old of await store.keys()) if (new URL(old.url).pathname.startsWith(folder)) await store.delete(old);
  await store.put(key, new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
}
