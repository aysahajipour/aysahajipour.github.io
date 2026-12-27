// Replaces 'unsafe-inline' in every page's script policy with the hashes of the inline scripts that page really has
// (runs after `next build`). A script that anyone manages to inject into a page is then refused by the browser,
// which matters because a signed-in visitor's session is kept in localStorage.
// The sample sites in out/showcase have their own, stricter policy (scripts/seal-demos.mjs).
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const POLICY = /(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")/i;
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const isCode = (attributes) => !/\ssrc=/i.test(attributes) && !/\stype="(?!text\/javascript|module)[^"]*"/i.test(attributes);

let pages = 0;
for (const entry of await readdir("out", { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
  const file = path.join(entry.parentPath, entry.name);
  if (path.relative("out", file).startsWith("showcase")) continue;
  const html = await readFile(file, "utf8");
  const policy = html.match(POLICY)?.[2].replaceAll("&#x27;", "'");
  if (!policy) { if (/<script\b/i.test(html)) throw new Error(`hash-csp: ${file} has scripts but no policy`); continue; } // only the Google verification file
  if (!/script-src [^;]*'unsafe-inline'/.test(policy)) throw new Error(`hash-csp: unexpected policy in ${file}`);
  const hashes = new Set();
  for (const [, attributes, code] of html.matchAll(SCRIPT)) if (isCode(attributes) && code) hashes.add(`'sha256-${createHash("sha256").update(code, "utf8").digest("base64")}'`);
  const next = policy.replace(/(script-src [^;]*?)'unsafe-inline'/, (_, start) => start + [...hashes].join(" "));
  await writeFile(file, html.replace(POLICY, (_, open, __, close) => open + next + close));
  pages++;
}
if (!pages) throw new Error("hash-csp: no page with a policy found");
console.log(`hash-csp: ${pages} pages now allow only their own inline scripts`);
