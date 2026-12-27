// Runs after `next build`: takes rules out of the published stylesheets that can never apply, because they name a
// class that no component and no page has. The stylesheets in src stay as they are, so nothing has to be cleaned by
// hand when a part of a page is removed (it left about a fifth of the home page's CSS behind).
// A class counts as used when its name appears anywhere in the code or in a page's HTML, or when code builds names
// that start the same way (`tone-${n}`). Everything unclear is kept. If a tool is missing the CSS is left as is.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

let postcss;
try { postcss = createRequire(import.meta.url)("postcss"); } catch { console.warn("prune-css: postcss not found, CSS left as is"); process.exit(0); }

async function files(dir, wanted) {
  return (await readdir(dir, { recursive: true, withFileTypes: true })).filter(e => e.isFile() && wanted.test(e.name)).map(e => path.join(e.parentPath, e.name));
}
const read = (list) => Promise.all(list.map(f => readFile(f, "utf8")));

const sheets = await files("out/_next/static", /\.css$/);
if (!sheets.length) throw new Error("prune-css: no stylesheets in out/_next/static");
const code = (await read(await files("src", /\.tsx?$/))).join("\n");
const html = (await read((await files("out", /\.html$/)).filter(f => !path.relative("out", f).startsWith("showcase")))).join("\n");
const words = new Set(code.match(/[A-Za-z_][\w-]*/g));
for (const [, list] of html.matchAll(/\bclass="([^"]*)"/g)) for (const name of list.split(/\s+/)) words.add(name);
const starts = [...code.matchAll(/([A-Za-z_][\w-]*)(?:\$\{|["'`]\s*\+)/g)].map(m => m[1]);
const used = (name) => name.startsWith("lucide") || words.has(name) || starts.some(s => name.startsWith(s));

/** Splits on commas that are not inside brackets. */
function split(list) {
  const out = [];
  let depth = 0, part = "";
  for (const ch of list) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === "," && !depth) { out.push(part); part = ""; } else part += ch;
  }
  return [...out, part];
}
/** The selector without parts that can never match, or null when nothing is left. :not() and :has() are kept whole. */
function clean(selector) {
  if (selector.includes("\\")) return selector;
  let out = "";
  for (let i = 0; i < selector.length;) {
    const rest = selector.slice(i);
    const group = /^:(is|where|not|has)\(/.exec(rest);
    if (group) {
      let depth = 1, end = i + group[0].length;
      while (depth) { const ch = selector[end++]; if (ch === undefined) return selector; if (ch === "(") depth++; if (ch === ")") depth--; }
      if (group[1] === "is" || group[1] === "where") {
        const parts = split(selector.slice(i + group[0].length, end - 1));
        const kept = parts.map(clean).filter(p => p !== null);
        if (!kept.length) return null;
        // :is() takes the weight of its heaviest part, so the list only gets shorter when that does not change the weight.
        out += group[1] === "where" || kept.length === parts.length || Math.max(...kept.map(weight)) === Math.max(...parts.map(weight)) ? `:${group[1]}(${kept.join(",")})` : selector.slice(i, end);
      } else out += selector.slice(i, end);
      i = end;
      continue;
    }
    const attribute = /^\[[^\]]*\]/.exec(rest);
    if (attribute) { out += attribute[0]; i += attribute[0].length; continue; }
    const name = /^\.([A-Za-z_][\w-]*)/.exec(rest);
    if (name) { if (!used(name[1])) return null; out += name[0]; i += name[0].length; continue; }
    out += selector[i++];
  }
  return out;
}
/** Specificity as one number, for comparing the parts of one :is() list. */
function weight(selector) {
  let total = 0;
  const flat = selector.replace(/:(is|not|has)\(((?:[^()]|\([^()]*\))*)\)/g, (_, __, inner) => { total += Math.max(...split(inner).map(weight)); return ""; }).replace(/:where\((?:[^()]|\([^()]*\))*\)/g, "");
  const count = (re) => (flat.match(re) || []).length;
  return total + count(/#[\w-]+/g) * 1e6 + (count(/\.[A-Za-z_][\w-]*/g) + count(/\[[^\]]*\]/g) + count(/(?<!:):(?!:|before|after)[a-z-]+/g)) * 1e3
    + count(/(^|[\s>+~])[a-z][\w-]*/gi) + count(/::[a-z-]+/g);
}

let before = 0, after = 0;
for (const file of sheets) {
  const css = await readFile(file, "utf8");
  const root = postcss.parse(css);
  root.walkRules(rule => {
    if (rule.parent.type === "atrule" && /keyframes/i.test(rule.parent.name)) return;
    const parts = split(rule.selector), kept = parts.map(clean).filter(p => p !== null);
    if (!kept.length) rule.remove();
    else if (kept.join(",") !== parts.join(",")) rule.selector = kept.join(",");
  });
  root.walkAtRules(rule => { if (rule.nodes && /^(media|supports|container)$/i.test(rule.name) && !rule.nodes.some(n => n.type !== "comment")) rule.remove(); });
  const next = root.toString();
  before += css.length; after += next.length;
  if (next !== css) await writeFile(file, next);
}
console.log(`prune-css: ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`);
