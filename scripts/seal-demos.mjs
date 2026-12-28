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
// Pictures, fonts and the shared base, motion and 3D files stay public; they are not the demo on their own.
//
// Needs NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and the secret SUPABASE_SERVICE_ROLE_KEY
// (GitHub → Settings → Secrets and variables → Actions → Secrets). Without the secret nothing is changed: a build at
// home keeps the front-end gate only, a release on GitHub stops. With the secret the lock is wanted, so a failed check stops the deploy:
// the site that is already online, with its demos sealed, simply stays.
import { createHash, randomBytes } from "node:crypto";
import { readdir, readFile, writeFile, rm, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out/showcase");
const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
// Trimmed: a key pasted into GitHub with a trailing newline or spaces is otherwise sent as a broken token.
const service = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim().replace(/^["']|["']$/g, "");
const BUCKET = "demos";
const stop = (msg) => {
  console.log(`::error title=Demos not sealed::${msg}. Nothing was published; the site that is online stays as it is. Run the workflow again.`);
  process.exit(1);
};

if (!url || !anon || !service) {
  if (process.env.GITHUB_ACTIONS) { console.error("seal-demos: the secret SUPABASE_SERVICE_ROLE_KEY is missing, so the demos would be readable; release stopped"); process.exit(1); }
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
// A sample may come in several looks, one more style sheet for each (base.js switches between them).
const LOOK_RE = /<link rel="stylesheet" href="(look-\d\.css)" (data-look-sheet="\d"(?: media="not all")?)[^>]*>/g;
const BASE_JS_RE = /<script src="\.\.\/base\.js"[^>]*><\/script>/;
const MOTION_JS_RE = /<script src="\.\.\/motion\.js"[^>]*><\/script>/;
// Only some samples draw in 3D; the shared code for it must run before their own script.
const SOLID_JS_RE = /<script src="\.\.\/solid\.js"[^>]*><\/script>/;
const APP_JS_RE = /<script src="app\.js"[^>]*><\/script>/;

/** New-style keys (sb_secret_…, sb_publishable_…) go only in the apikey header; legacy JWT keys also as Bearer. */
const keyHeaders = (key) => (key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` });
/** fetch with a time limit; a network failure or a server error is tried three times before giving up. */
async function request(target, options) {
  for (let attempt = 1; ; attempt++) {
    let problem;
    try {
      const res = await fetch(target, { ...options, signal: AbortSignal.timeout(20000) });
      if (res.status < 500 || attempt === 3) return res;
      problem = `status ${res.status}`;
    } catch (e) { problem = e.message; }
    if (attempt === 3) stop(`Supabase could not be reached (${problem})`);
    await new Promise(done => setTimeout(done, attempt * 3000));
  }
}
async function api(method, pathname, { key = service, body, headers = {} } = {}) {
  return request(url + pathname, { method, headers: { ...keyHeaders(key), ...headers }, body });
}

// The loader and the shared styles go inside each page: on a slow line every separate file costs another wait.
// Unquoted: the minifier may have folded the constants into longer strings.
const loader = (await readFile(path.join(root, "loader.js"), "utf8")).replaceAll("__AISA_SB_URL__", url).replaceAll("__AISA_SB_KEY__", anon).replaceAll("__AISA_AUTH_KEY__", authKey);
if (loader.includes("__AISA_")) stop("loader.js placeholders were not all filled");
const loaderJs = safeScript(loader);
const SHARED_CSS_RE = /<link rel="stylesheet" href="\.\.\/((?:fonts\/)?[\w-]+\.css)"[^>]*>/g;
async function inlineSharedCss(html) {
  const css = new Map();
  for (const [, file] of html.matchAll(SHARED_CSS_RE)) {
    const dir = path.posix.dirname(`../${file}`);
    const text = await readFile(path.join(root, file), "utf8");
    // Addresses inside the file were relative to it; now they are read from the demo's own page.
    css.set(file, text.replace(/url\((["']?)(?!data:|https?:|\/|#)([^)"']+)\1\)/g, (_, q, target) => `url(${q}${path.posix.join(dir, target)}${q})`));
  }
  return html.replace(SHARED_CSS_RE, (_, file) => `<style>${css.get(file)}</style>`);
}

// 1. Bundle every demo.
const baseJs = await readFile(path.join(root, "base.js"), "utf8");
const motionJs = await readFile(path.join(root, "motion.js"), "utf8");
const solidJs = await readFile(path.join(root, "solid.js"), "utf8");
const demos = [];
const NEEDS_SCRIPT = {
  fa: ["برای دیدن این نمونه، جاوااسکریپت مرورگر را روشن کن.", "/website/", "معرفی نمونه‌ها"],
  en: ["Turn on JavaScript in your browser to see this sample.", "/en/website/", "About the samples"],
  fr: ["Activez JavaScript dans votre navigateur pour voir cet exemple.", "/fr/website/", "Présentation des exemples"],
  ar: ["فعّل جافاسكربت في متصفحك لرؤية هذا النموذج.", "/ar/website/", "عن النماذج"],
};
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const dir = path.join(root, entry.name);
  let html, css, app;
  try {
    [html, css, app] = await Promise.all(["index.html", "style.css", "app.js"].map(f => readFile(path.join(dir, f), "utf8")));
  } catch { continue; } // fonts/, previews/
  if (!CSP_RE.test(html) || !STYLE_RE.test(html) || !BASE_JS_RE.test(html) || !APP_JS_RE.test(html) || !MOTION_JS_RE.test(html) || !html.includes("</body>")) {
    stop(`showcase/${entry.name}/index.html has an unexpected layout`);
  }
  html = await inlineSharedCss(html);
  const looks = new Map();
  for (const [, file] of html.matchAll(LOOK_RE)) looks.set(file, await readFile(path.join(dir, file), "utf8"));
  const csp = html.match(CSP_RE)[0];
  const scripts = [baseJs, ...(SOLID_JS_RE.test(html) ? [solidJs] : []), app, motionJs].map(safeScript);
  const bundle = html
    .replace(CSP_RE, "")
    .replace(STYLE_RE, () => `<style>${css}</style>`)
    .replace(LOOK_RE, (_, file, marks) => `<style ${marks}>${looks.get(file)}</style>`)
    .replace(BASE_JS_RE, "")
    .replace(SOLID_JS_RE, "")
    .replace(APP_JS_RE, "")
    .replace(MOTION_JS_RE, "")
    .replace("</body>", () => scripts.map(s => `<script>${s}</script>`).join("") + "</body>");
  // The loader page keeps the demo's own policy, plus Supabase for the download and the demo's inline scripts.
  const stubCsp = csp
    .replace("script-src 'self'", `script-src 'self' ${[loaderJs, ...scripts].map(sha).join(" ")}`)
    .replace("connect-src 'self'", `connect-src 'self' ${url}`);
  if (!stubCsp.includes("sha256-") || !stubCsp.includes(url)) stop(`could not extend the CSP of showcase/${entry.name}`);
  // A new name for new content: visitors with the previous page open keep getting the previous demo.
  const file = `${entry.name}.${createHash("sha256").update(bundle).digest("hex").slice(0, 12)}.html`;
  const head = html.slice(0, html.indexOf("</head>"))
    .replace(CSP_RE, () => `${stubCsp}<link rel="preconnect" href="${url}" crossorigin><script>${loaderJs}</script>`)
    .replace(STYLE_RE, "")
    .replace(LOOK_RE, "")
    .replace(BASE_JS_RE, "")
    .replace(SOLID_JS_RE, "")
    .replace(APP_JS_RE, "")
    .replace(MOTION_JS_RE, "")
    .replace(/<html([^>]*)>/i, `<html$1 data-demo="${entry.name}" data-demo-file="${file}" class="demo-loading">`);
  const [ask, guide, guideName] = NEEDS_SCRIPT[html.match(/<html[^>]*\slang="(\w+)"/)?.[1]] ?? NEEDS_SCRIPT.fa;
  const stub = `${head}</head><body>` +
    `<div class="demo-poster" style="background-image:url('../previews/${entry.name}-design-1.webp')" aria-hidden="true"></div>` +
    `<div class="demo-spinner" role="status" aria-label="loading"></div>` +
    `<noscript><style>.demo-spinner{display:none!important}</style><p class="demo-noscript">${ask} <a href="${guide}">${guideName}</a></p></noscript></body></html>`;
  demos.push({ slug: entry.name, file, dir, bundle, stub, looks: [...looks.keys()] });
}
if (!demos.length) { console.log("seal-demos: no demos found"); process.exit(0); }

// 2. Private bucket (created if missing; an existing one is made private) and upload.
let res = await api("POST", "/storage/v1/bucket", { body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }), headers: { "Content-Type": "application/json" } });
if (!res.ok) {
  res = await api("PUT", `/storage/v1/bucket/${BUCKET}`, { body: JSON.stringify({ id: BUCKET, public: false }), headers: { "Content-Type": "application/json" } });
  if (!res.ok) stop(`could not create or update the "${BUCKET}" bucket (${res.status} ${await res.text()}); key: ${keyKind}`);
}
// The file name changes with its content, so the visitor's own browser may keep a copy (shared caches may not):
// opening the same demo again then needs no download.
for (const d of demos) {
  res = await api("POST", `/storage/v1/object/${BUCKET}/${d.file}`, { body: d.bundle, headers: { "Content-Type": "text/html; charset=utf-8", "x-upsert": "true", "cache-control": "private, max-age=86400" } });
  if (!res.ok) stop(`upload of ${d.slug} failed (${res.status} ${await res.text()})`);
}
console.log(`seal-demos: uploaded ${demos.length} demos to the private bucket`);

// 3. Check access: anonymous must be refused, a signed-in user must get the file.
const probe = `/storage/v1/object/authenticated/${BUCKET}/${demos[0].file}`;
res = await api("GET", probe, { key: anon });
if (res.ok) stop(`anonymous visitors can read the "${BUCKET}" bucket; check supabase/demos-storage.sql`);
res = await api("GET", `/storage/v1/object/public/${BUCKET}/${demos[0].file}`, { key: anon });
if (res.ok) stop(`the "${BUCKET}" bucket is public`);

const email = `ci-demo-check-${Date.now()}@example.com`;
const password = randomBytes(24).toString("base64url");
res = await api("POST", "/auth/v1/admin/users", { body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { full_name: "CI demo check" } }), headers: { "Content-Type": "application/json" } });
if (!res.ok) stop(`could not create the test user (${res.status})`);
const userId = (await res.json()).id;
let readable = false, reason = "";
try {
  res = await request(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: anon, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  if (!res.ok) reason = `test sign-in failed (${res.status}); if CAPTCHA is on, the check cannot sign in`;
  else {
    const { access_token } = await res.json();
    res = await request(url + probe, { headers: { apikey: anon, Authorization: `Bearer ${access_token}` } });
    readable = res.ok && (await res.text()).includes("<body");
    if (!readable) reason = `a signed-in user cannot read the demos (${res.status}); run supabase/demos-storage.sql in the SQL Editor`;
  }
} finally {
  const gone = await api("DELETE", `/auth/v1/admin/users/${userId}`);
  if (!gone.ok) console.log(`::warning title=Test user left behind::delete ${email} in Supabase → Authentication → Users (${gone.status})`);
}
if (!readable) stop(reason);

// 4. Swap the public files for the loader.
// (loader.js itself stays too: pages kept in a browser from an earlier deploy still ask for it.)
await writeFile(path.join(root, "loader.js"), loader);
for (const d of demos) {
  await writeFile(path.join(d.dir, "index.html"), d.stub);
  await rm(path.join(d.dir, "style.css"), { force: true });
  await rm(path.join(d.dir, "app.js"), { force: true });
  for (const look of d.looks) await rm(path.join(d.dir, look), { force: true });
}
console.log(`seal-demos: ${demos.length} demos sealed; the public site now has only the loader`);
