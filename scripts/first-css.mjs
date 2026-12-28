// Runs after prune-css: puts the styles a page's own HTML needs inside that page, so its first picture no longer waits
// for some twenty stylesheets. On a slow line that wait was longer than the wait for the page itself.
// The stylesheets stay in the page and load alongside without holding it up; once all of them are there a small
// script switches them on together, in one step, and drops the copy. React finds the links it expects. Until then only
// what the page itself shows has its styles, so a window that opens by script waits for them (src/lib/stylesReady.ts).
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const postcss = createRequire(import.meta.url)("postcss");
const LINK = /<link rel="stylesheet" href="([^"]+\.css)"[^>]*data-precedence="next"[^>]*\/?>/g;
// A sheet that fails to arrive must not keep the others off: "error" counts as done too.
const SWITCH = `(function(){var l=[].slice.call(document.querySelectorAll('link[data-late]')),n=l.length;function d(){if(--n)return;l.forEach(function(x){x.media='all'});document.getElementById('first-css').remove();dispatchEvent(new Event('styles-ready'))}l.forEach(function(x){if(x.sheet)d();else{x.addEventListener('load',d,{once:true});x.addEventListener('error',d,{once:true})}})})()`;

const sheets = new Map();
async function sheet(href) {
  if (!sheets.has(href)) sheets.set(href, postcss.parse(await readFile(path.join("out", href), "utf8")));
  return sheets.get(href);
}

/** Whether every class, id and attribute-free name in the selector exists in the page. State parts in :not() don't count. */
function fits(selector, words) {
  const plain = selector.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, "").replace(/\[[^\]]*\]/g, "")
    .replace(/:where\(([^(),]*)\)/g, " $1 "); // a :where() with one part only (index-css.mjs) asks for all its names too
  if (/:(is|where|has)\(/.test(plain)) return true; // unclear: keep
  return [...plain.matchAll(/[.#]((?:[\w-]|\\.|[^\x00-\x7f])+)/g)].every(m => m[1].includes("\\") || words.has(m[1]));
}

let count = 0, most = 0;
for (const entry of await readdir("out", { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
  const file = path.join(entry.parentPath, entry.name);
  if (path.relative("out", file).startsWith("showcase")) continue;
  const html = await readFile(file, "utf8");
  const links = [...html.matchAll(LINK)];
  if (!links.length) continue;
  const words = new Set(["mm-locked"]);
  for (const [, , list] of html.matchAll(/\b(class|id)="([^"]*)"/g)) for (const name of list.split(/\s+/)) words.add(name);
  const page = postcss.root();
  for (const [, href] of links) {
    const copy = (await sheet(href)).clone();
    copy.walkRules(rule => {
      if (rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
      const kept = rule.selectors.filter(s => fits(s, words));
      if (!kept.length) rule.remove(); else if (kept.length < rule.selectors.length) rule.selectors = kept;
    });
    // Addresses inside a stylesheet are relative to it; in the page they are not.
    copy.walkDecls(d => { if (d.value.includes("url(")) d.value = d.value.replace(/url\((["']?)(?!data:|\/|https?:|#)([^"')]+)\1\)/g, (_, q, u) => `url(${q}${path.posix.join(path.posix.dirname(href), u)}${q})`); });
    page.append(copy.nodes);
  }
  page.walkAtRules(r => { if (r.nodes && !r.nodes.length) r.remove(); });
  // Movements nobody in this copy asks for.
  let text = page.toString();
  page.walkAtRules(/keyframes$/, r => { if (text.split(r.params).length < 3) r.remove(); });
  text = page.toString().replaceAll("</", "<\\/");
  let first = true;
  const next = html.replace(LINK, tag => {
    const late = tag.replace("<link ", '<link media="not all" data-late="" fetchpriority="high" ');
    if (!first) return late;
    first = false;
    return `<style id="first-css">${text}</style>${late}`;
  }).replace("</head>", () => `<script>${SWITCH}</script></head>`);
  await writeFile(file, next);
  count++; most = Math.max(most, text.length);
}
if (!count) throw new Error("first-css: no page with stylesheets found");
console.log(`first-css: ${count} pages carry their own first styles (at most ${Math.round(most / 1024)} KB before compression)`);
