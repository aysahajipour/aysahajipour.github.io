// Keeps the site's files on the visitor's device. GitHub Pages lets browsers keep a file for ten minutes only, so
// without this every later visit asks for everything again over a slow line.
// - Pages always come from the network, so a new version shows at once; the kept copy is used only when the network
//   fails, answers with a server error or has not answered after a second and a half.
// - Built files (/_next/static/) have a new name in every version, so the kept copy is always right.
// - Pictures and fonts come from the device and are checked again in the background once a day.
// The panels and the sample sites are left alone: they decide themselves who may see what.
const FILES = "files-1", PAGES = "pages-1";
const MOST = { [FILES]: 320, [PAGES]: 30 };
const DAY = 864e5, PATIENCE = 1500;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (/^(files|pages)-/.test(name) && !(name in MOST)) await caches.delete(name);
  await self.registration.navigationPreload?.enable();
  await self.clients.claim();
})()));

async function put(name, key, response) {
  try {
    const cache = await caches.open(name);
    // Added last, so the oldest ones go first when there are too many.
    await cache.delete(key);
    await cache.put(key, response);
    const keys = await cache.keys();
    for (const old of keys.slice(0, Math.max(0, keys.length - MOST[name]))) await cache.delete(old);
  } catch { /* no room left: the site works without it */ }
}
const whole = response => response.status === 200 && response.type === "basic" && !response.redirected;

async function file(event, fixed) {
  const { request } = event, key = new URL(request.url).pathname;
  const kept = await caches.match(key, { cacheName: FILES });
  const load = async () => {
    const response = await fetch(request);
    if (whole(response)) event.waitUntil(put(FILES, key, response.clone()));
    return response;
  };
  if (!kept) return load();
  if (!fixed && !(Date.now() - Date.parse(kept.headers.get("date") ?? "") < DAY)) event.waitUntil(load().catch(() => {}));
  return kept;
}

async function page(event) {
  const key = new URL(event.request.url).pathname;
  const fresh = (async () => {
    const response = (await event.preloadResponse) || await fetch(event.request);
    if (whole(response)) event.waitUntil(put(PAGES, key, response.clone()));
    return response;
  })();
  event.waitUntil(fresh.catch(() => {}));
  const kept = await caches.match(key, { cacheName: PAGES });
  if (!kept) return fresh;
  return Promise.race([fresh.then(response => response.status < 500 ? response : kept, () => kept), new Promise(done => setTimeout(done, PATIENCE, kept))]);
}

self.addEventListener("fetch", event => {
  const { request } = event, url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || request.headers.has("range")) return;
  if (request.mode === "navigate") {
    if (!/^\/((\w\w\/)?(account|admin)|showcase)\//.test(url.pathname)) event.respondWith(page(event));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) event.respondWith(file(event, true));
  else if (/\.(woff2|avif|webp|png|jpg|ico)$/.test(url.pathname)) event.respondWith(file(event, false));
});
