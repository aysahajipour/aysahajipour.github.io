// After `next build` (static export), make the published demo sites in out/showcase harder to reuse:
// strip comments and minify their HTML, CSS and JavaScript (names mangled), and write the site's own
// host names into base.js so a copied demo stops working anywhere else.
// The readable sources stay in public/showcase. If a minifier is missing the file is left as is,
// so a deploy never fails because of this step.
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const root = path.resolve("out/showcase");

try { await stat(root); } catch { console.log("protect-demos: no out/showcase, skipped"); process.exit(0); }

let terser, postcss, cssnano;
try { terser = require("next/dist/compiled/terser"); } catch { console.warn("protect-demos: terser not found, JS left as is"); }
try { postcss = require("postcss"); cssnano = require("next/dist/compiled/cssnano-simple"); } catch { console.warn("protect-demos: cssnano not found, CSS left as is"); }

/** Host names the demos may run on: the GitHub Pages address plus the custom domain, if set. */
const hosts = new Set(["aysahajipour.github.io"]);
try {
  const custom = new URL(process.env.NEXT_PUBLIC_SITE_URL || "").hostname;
  if (custom) { hosts.add(custom); hosts.add(custom.startsWith("www.") ? custom.slice(4) : `www.${custom}`); }
} catch { /* no custom domain */ }

/** Members-only demos: the localStorage key supabase-js keeps the session under (sb-<project ref>-auth-token).
 *  Only when the panel is configured (both Supabase values set), as in src/lib/demoAccess.ts. */
let authKey = "";
try {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    authKey = `sb-${new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname.split(".")[0]}-auth-token`;
  }
} catch { /* no Supabase: demos stay open */ }
console.log(authKey ? "protect-demos: demos are members-only" : "protect-demos: no Supabase, demos stay open");

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

function minifyHtml(html) {
  return html
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "> <")
    .replace(/\n\s*/g, "\n")
    .trim();
}

let before = 0, after = 0;
for await (const file of walk(root)) {
  const ext = path.extname(file);
  if (![".js", ".css", ".html"].includes(ext)) continue;
  let src = await readFile(file, "utf8");
  before += Buffer.byteLength(src);
  if (ext === ".js" && path.basename(file) === "base.js") {
    // Match the assignments, not the comments that mention the placeholders.
    src = src.replace('const HOSTS = "__AISA_HOSTS__"', `const HOSTS = ${JSON.stringify([...hosts])}`);
    if (authKey) src = src.replace('const AUTH_KEY = "__AISA_AUTH_KEY__"', `const AUTH_KEY = ${JSON.stringify(authKey)}`);
  }
  let out = src;
  try {
    if (ext === ".js" && terser) {
      out = (await terser.minify(src, { compress: { passes: 2 }, mangle: { toplevel: true }, format: { comments: false } })).code ?? src;
    } else if (ext === ".css" && postcss && cssnano) {
      out = (await postcss([cssnano()]).process(src, { from: undefined })).css;
    } else if (ext === ".html") {
      out = minifyHtml(src);
    }
  } catch (err) {
    console.warn(`protect-demos: kept ${path.relative(root, file)} as is (${err.message})`);
    out = src;
  }
  after += Buffer.byteLength(out);
  await writeFile(file, out);
}
console.log(`protect-demos: ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB; hosts: ${[...hosts].join(", ")}`);
