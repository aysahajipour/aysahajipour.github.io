// Last look at out/ before it goes live (after `npm run build` and `npm run seal`): every page is whole,
// every file it asks for exists, and no sample site is readable without an account.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const problems = [];
const files = (await readdir("out", { recursive: true, withFileTypes: true })).filter(e => e.isFile()).map(e => path.relative("out", path.join(e.parentPath, e.name)));
const pages = files.filter(f => f.endsWith(".html") && !f.startsWith("showcase") && !/^google[0-9a-f]+\.html$/.test(f));
const published = address => {
  const file = path.join("out", decodeURIComponent(address.split(/[?#]/)[0]));
  return existsSync(file) && (path.extname(file) !== "" || existsSync(path.join(file, "index.html")));
};

const indexed = new Set([...(await readFile("out/sitemap.xml", "utf8")).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
const missing = new Map();
for (const page of pages) {
  const html = await readFile(path.join("out", page), "utf8");
  const fail = text => problems.push(`${page}: ${text}`);
  const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/i)?.[1] ?? "";
  if (!/script-src [^;]*sha256-/.test(policy) || /script-src [^;]*unsafe-inline/.test(policy)) fail("the script policy is not the hashed one");
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!code || /\ssrc=/i.test(attributes) || /\stype="(?!text\/javascript|module)/i.test(attributes)) continue;
    if (!policy.includes(`sha256-${createHash("sha256").update(code, "utf8").digest("base64")}`)) { fail("the policy blocks one of its own scripts"); break; }
  }
  if (!/<title>[^<]+<\/title>/.test(html)) fail("no title");
  const isError = /(^|\/)(404|_not-found)/.test(page);
  if (!isError && !/<meta name="description" content="[^"]+"/.test(html)) fail("no description");
  const headings = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (headings > 1) fail(`${headings} main headings`);
  const address = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "";
  if (indexed.delete(address)) {
    const text = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (headings !== 1) fail("no main heading");
    if (text.length < 250) fail(`only ${text.length} letters of text`);
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) fail("in the sitemap but closed to search engines");
  }
  const addresses = [...html.matchAll(/\s(?:src|href)="(\/(?!\/)[^"]*)"/g)].map(m => m[1]);
  for (const [, set] of html.matchAll(/\ssrcset="([^"]*)"/gi)) addresses.push(...set.split(",").map(part => part.trim().split(/\s+/)[0]).filter(a => a.startsWith("/")));
  for (const address of addresses) if (!published(address.replaceAll("&amp;", "&"))) missing.set(address, page);
}
for (const address of indexed) problems.push(`${address} is in the sitemap but no page has it as its address`);
for (const [address, page] of missing) problems.push(`${page}: ${address} does not exist`);
for (const must of ["index.html", "demo/index.html", "account/index.html", "admin/index.html", "en/demo/index.html", "fr/account/index.html", "ar/admin/index.html", "sitemap.xml", "robots.txt", "llms.txt", "sw.js"]) if (!files.includes(must)) problems.push(`${must} is missing`);

const samples = (await readdir("scripts/demo-words")).map(f => f.replace(".json", "")).flatMap(slug => ["", "-en", "-fr", "-ar"].map(lang => slug + lang));
for (const slug of samples) {
  if (!files.includes(`showcase/${slug}/index.html`)) { problems.push(`showcase/${slug}/ is missing`); continue; }
  const shots = ["design-1", "design-2", "design-3", "design-1-m", "design-2-m", "design-3-m", "front", "front-s"].map(name => `showcase/previews/${slug}-${name}`).concat(`demos/wall/${slug}-site`, `demos/wall/${slug}-site-s`);
  for (const shot of [...shots.flatMap(s => [`${s}.webp`, `${s}.avif`]), `demos/og/${slug}.jpg`]) if (!files.includes(shot)) problems.push(`${shot} is missing`);
  // Sealed only for a release (deploy.yml); a build without the secret key keeps the sample itself.
  if (!process.env.SEALED) continue;
  const open = files.filter(f => f.startsWith(`showcase/${slug}/`) && /\.(js|css)$/.test(f));
  if (open.length) problems.push(`${slug}: ${open.join(", ")} can be read without an account`);
  if (!(await readFile(`out/showcase/${slug}/index.html`, "utf8")).includes("data-demo-file")) problems.push(`${slug}: the page is not the loader`);
}
if (!samples.length) problems.push("no sample sites found");

if (problems.length) {
  console.error(`smoke: ${problems.length} problems\n${problems.slice(0, 40).join("\n")}`);
  process.exit(1);
}
console.log(`smoke: ${pages.length} pages and ${samples.length} samples are whole`);
