// Last look at out/ before it goes live (after `npm run build` and `npm run seal`): every page is whole,
// every file it asks for exists, and no sample site is readable without an account.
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

const missing = new Map();
for (const page of pages) {
  const html = await readFile(path.join("out", page), "utf8");
  const fail = text => problems.push(`${page}: ${text}`);
  const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/i)?.[1] ?? "";
  if (!/script-src [^;]*sha256-/.test(policy) || /script-src [^;]*unsafe-inline/.test(policy)) fail("the script policy is not the hashed one");
  if (!/<title>[^<]+<\/title>/.test(html)) fail("no title");
  const isError = /(^|\/)(404|_not-found)/.test(page);
  if (!isError && !/<meta name="description" content="[^"]+"/.test(html)) fail("no description");
  const headings = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (headings > 1) fail(`${headings} main headings`);
  const addresses = [...html.matchAll(/\s(?:src|href)="(\/(?!\/)[^"]*)"/g)].map(m => m[1]);
  for (const [, set] of html.matchAll(/\ssrcset="([^"]*)"/gi)) addresses.push(...set.split(",").map(part => part.trim().split(/\s+/)[0]).filter(a => a.startsWith("/")));
  for (const address of addresses) if (!published(address.replaceAll("&amp;", "&"))) missing.set(address, page);
}
for (const [address, page] of missing) problems.push(`${page}: ${address} does not exist`);
for (const must of ["index.html", "demo/index.html", "account/index.html", "admin/index.html", "sitemap.xml", "robots.txt", "llms.txt", "sw.js"]) if (!files.includes(must)) problems.push(`${must} is missing`);

const samples = (await readdir("public/showcase", { withFileTypes: true })).filter(e => e.isDirectory() && existsSync(`public/showcase/${e.name}/index.html`)).map(e => e.name);
for (const slug of samples) {
  for (const n of [1, 2, 3]) for (const kind of ["", "-m"]) for (const type of ["webp", "avif"]) {
    const shot = `showcase/previews/${slug}-design-${n}${kind}.${type}`;
    if (!files.includes(shot)) problems.push(`${shot} is missing`);
  }
  // Sealed only where the secret key is known; a local build keeps the sample itself.
  if (!process.env.CI) continue;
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
