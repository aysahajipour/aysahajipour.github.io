// Server-side lock for the demo sites (runs after protect-demos.mjs, in the deploy workflow).
//
// GitHub Pages serves every file to anyone, so a front-end gate alone can be bypassed by opening the
// files directly. This step moves each demo out of the public site:
//   1. bundles out/showcase/<slug>/{index.html, style.css, app.js} (+ base.js) into one HTML file,
//   2. uploads it to the private Supabase Storage bucket "demos" (readable only by signed-in users,
//      see supabase/demos-storage.sql),
//   3. checks with a throw-away test user that a signed-in user can read it and an anonymous one cannot,
//   4. only then replaces the public page with a small loader (public/showcase/loader.js) and deletes
//      the demo's own style.css and app.js from the published site.
// Pictures, fonts and the shared base.css/base.js stay public; they are not the demo on their own.
//
// Needs NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and the secret SUPABASE_SERVICE_ROLE_KEY
// (GitHub → Settings → Secrets and variables → Actions → Secrets). Without them, or if any check fails,
// nothing is changed and the demos keep the front-end gate only: a deploy never breaks because of this.
import { createHash, randomBytes } from "node:crypto";
import { readdir, readFile, writeFile, rm, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out/showcase");
const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
// Trimmed: a key pasted into GitHub with a trailing newline or spaces is otherwise sent as a broken token.
const service = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim().replace(/^["']|["']$/g, "");
const BUCKET = "demos";
const warn = (msg) => console.log(`::warning title=Demos not sealed::${msg}`);

if (!url || !anon || !service) {
  console.log("seal-demos: SUPABASE_SERVICE_ROLE_KEY not set, demos keep the front-end gate only");
  process.exit(0);
}
try { await stat(root); } catch { console.log("seal-demos: no out/showcase, skipped"); process.exit(0); }

const ref = new URL(url).hostname.split(".")[0];
// Which kind of key was given (never the key itself), to make a failed setup easy to diagnose.
const keyKind = service.startsWith("sb_secret_") ? "secret key (sb_secret_)" : service.startsWith("sb_publishable_") ? "PUBLISHABLE key: wrong key, use the secret one" : /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(service) ? "legacy JWT key" : `unrecognised key format (length ${service.length})`;
console.log(`seal-demos: using ${keyKind}`);
const authKey = `sb-${ref}-auth-token`;
const sha = (text) => `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;
const safeScript = (js) => js.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
const CSP_RE = /<meta http-equiv="Content-Security-Policy"[^>]*>/i;
const STYLE_RE = /<link rel="stylesheet" href="style\.css"[^>]*>/;
const BASE_JS_RE = /<script src="\.\.\/base\.js"[^>]*><\/script>/;
const APP_JS_RE = /<script src="app\.js"[^>]*><\/script>/;

/** New-style keys (sb_secret_…, sb_publishable_…) go only in the apikey header; legacy JWT keys also as Bearer. */
const keyHeaders = (key) => (key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` });
async function api(method, pathname, { key = service, body, headers = {} } = {}) {
  return fetch(url + pathname, { method, headers: { ...keyHeaders(key), ...headers }, body });
}

// 1. Bundle every demo.
const baseJs = await readFile(path.join(root, "base.js"), "utf8");
const demos = [];
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const dir = path.join(root, entry.name);
  let html, css, app;
  try {
    [html, css, app] = await Promise.all(["index.html", "style.css", "app.js"].map(f => readFile(path.join(dir, f), "utf8")));
  } catch { continue; } // fonts/, previews/
  if (!CSP_RE.test(html) || !STYLE_RE.test(html) || !BASE_JS_RE.test(html) || !APP_JS_RE.test(html) || !html.includes("</body>")) {
    warn(`showcase/${entry.name}/index.html has an unexpected layout; nothing was sealed`);
    process.exit(0);
  }
  const csp = html.match(CSP_RE)[0];
  const scripts = [safeScript(baseJs), safeScript(app)];
  const bundle = html
    .replace(CSP_RE, "")
    .replace(STYLE_RE, () => `<style>${css}</style>`)
    .replace(BASE_JS_RE, "")
    .replace(APP_JS_RE, "")
    .replace("</body>", () => scripts.map(s => `<script>${s}</script>`).join("") + "</body>");
  // The loader page keeps the demo's own policy, plus Supabase for the download and the demo's two inline scripts.
  const stubCsp = csp
    .replace("script-src 'self'", `script-src 'self' ${scripts.map(sha).join(" ")}`)
    .replace("connect-src 'self'", `connect-src 'self' ${url}`);
  if (!stubCsp.includes("sha256-") || !stubCsp.includes(url)) { warn(`could not extend the CSP of showcase/${entry.name}`); process.exit(0); }
  const head = html.slice(0, html.indexOf("</head>"))
    .replace(CSP_RE, stubCsp)
    .replace(STYLE_RE, "")
    .replace(BASE_JS_RE, "")
    .replace(APP_JS_RE, "")
    .replace(/<html([^>]*)>/i, `<html$1 data-demo="${entry.name}" class="demo-loading">`);
  const stub = `${head}<script src="../loader.js" defer></script></head><body>` +
    `<div class="demo-poster" style="background-image:url('../previews/${entry.name}.webp')" aria-hidden="true"></div>` +
    `<div class="demo-spinner" role="status" aria-label="loading"></div></body></html>`;
  demos.push({ slug: entry.name, dir, bundle, stub });
}
if (!demos.length) { console.log("seal-demos: no demos found"); process.exit(0); }

// 2. Private bucket (created if missing; an existing one is made private) and upload.
let res = await api("POST", "/storage/v1/bucket", { body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }), headers: { "Content-Type": "application/json" } });
if (!res.ok) {
  res = await api("PUT", `/storage/v1/bucket/${BUCKET}`, { body: JSON.stringify({ id: BUCKET, public: false }), headers: { "Content-Type": "application/json" } });
  if (!res.ok) { warn(`could not create or update the "${BUCKET}" bucket (${res.status} ${await res.text()}); key: ${keyKind}`); process.exit(0); }
}
for (const d of demos) {
  res = await api("POST", `/storage/v1/object/${BUCKET}/${d.slug}.html`, { body: d.bundle, headers: { "Content-Type": "text/html; charset=utf-8", "x-upsert": "true", "cache-control": "no-cache" } });
  if (!res.ok) { warn(`upload of ${d.slug} failed (${res.status} ${await res.text()})`); process.exit(0); }
}
console.log(`seal-demos: uploaded ${demos.length} demos to the private bucket`);

// 3. Check access: anonymous must be refused, a signed-in user must get the file.
const probe = `/storage/v1/object/authenticated/${BUCKET}/${demos[0].slug}.html`;
res = await api("GET", probe, { key: anon });
if (res.ok) { warn(`anonymous visitors can read the "${BUCKET}" bucket; check supabase/demos-storage.sql`); process.exit(0); }
res = await api("GET", `/storage/v1/object/public/${BUCKET}/${demos[0].slug}.html`, { key: anon });
if (res.ok) { warn(`the "${BUCKET}" bucket is public`); process.exit(0); }

const email = `ci-demo-check-${Date.now()}@example.com`;
const password = randomBytes(24).toString("base64url");
res = await api("POST", "/auth/v1/admin/users", { body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { full_name: "CI demo check" } }), headers: { "Content-Type": "application/json" } });
if (!res.ok) { warn(`could not create the test user (${res.status})`); process.exit(0); }
const userId = (await res.json()).id;
let readable = false, reason = "";
try {
  res = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: anon, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  if (!res.ok) reason = `test sign-in failed (${res.status}); if CAPTCHA is on, the check cannot sign in`;
  else {
    const { access_token } = await res.json();
    res = await fetch(url + probe, { headers: { apikey: anon, Authorization: `Bearer ${access_token}` } });
    readable = res.ok && (await res.text()).includes("<body");
    if (!readable) reason = `a signed-in user cannot read the demos (${res.status}); run supabase/demos-storage.sql in the SQL Editor`;
  }
} finally {
  await api("DELETE", `/auth/v1/admin/users/${userId}`);
}
if (!readable) { warn(reason); process.exit(0); }

// 4. Swap the public files for the loader.
let loader = await readFile(path.join(root, "loader.js"), "utf8");
// Unquoted: the minifier may have folded the constants into longer strings.
loader = loader.replaceAll("__AISA_SB_URL__", url).replaceAll("__AISA_SB_KEY__", anon).replaceAll("__AISA_AUTH_KEY__", authKey);
if (loader.includes("__AISA_")) { warn("loader.js placeholders were not all filled"); process.exit(0); }
await writeFile(path.join(root, "loader.js"), loader);
for (const d of demos) {
  await writeFile(path.join(d.dir, "index.html"), d.stub);
  await rm(path.join(d.dir, "style.css"), { force: true });
  await rm(path.join(d.dir, "app.js"), { force: true });
}
console.log(`seal-demos: ${demos.length} demos sealed; the public site now has only the loader`);
