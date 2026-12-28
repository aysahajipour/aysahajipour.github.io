// Runs after prune-css: rewrites selectors that end in a list, such as `.page :is(.card, .note b)`. A browser finds the
// rules for an element by the class, id or tag at the very end of a selector. With :is() there it has nothing to go by
// and tries the rule on every element of the page; hundreds of such rules were most of the home page's work on a phone.
// `.page :is(.card, .note b)` becomes `.page .card:not(._), .page b:where(.note b):not(._)`. It matches exactly the same
// elements with exactly the same weight: an :is() list weighs as much as its heaviest part, and :not(._) and :not(_),
// which are always true, make up the difference. Whatever is unclear stays as it was written.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

/** Index after the bracket that opens at `i`, with quoted text skipped. */
function closing(text, i) {
  const ends = [];
  for (; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' || ch === "'") { i = text.indexOf(ch, i + 1); if (i < 0) break; }
    else if (ch === "(") ends.push(")");
    else if (ch === "[") ends.push("]");
    else if (ch === ")" || ch === "]") { if (ends.pop() !== ch) break; if (!ends.length) return i + 1; }
  }
  throw new Error("unclear selector");
}
/** Splits a list on the commas that are not inside brackets. */
export function split(list) {
  const out = [];
  let from = 0;
  for (let i = 0; i < list.length;) {
    if (list[i] === "(" || list[i] === "[") i = closing(list, i);
    else if (list[i++] === ",") { out.push(list.slice(from, i - 1).trim()); from = i; }
  }
  return [...out, list.slice(from).trim()];
}
/** Where the last compound starts: after the last space, `>`, `+` or `~` outside brackets. */
function lastStart(selector) {
  let start = 0;
  for (let i = 0; i < selector.length;) {
    if (selector[i] === "(" || selector[i] === "[") i = closing(selector, i);
    else if (/[\s>+~]/.test(selector[i++])) start = i;
  }
  return start;
}
/** The simple selectors of a compound: `a.b:is(c)` gives `a`, `.b`, `:is(c)`. */
function simples(compound) {
  const out = [];
  for (let i = 0; i < compound.length;) {
    if (compound[i] === "[") { const end = closing(compound, i); out.push(compound.slice(i, end)); i = end; continue; }
    const name = /^(?:\*|::?[a-z-]+|[.#]?[A-Za-z_-][\w-]*)/.exec(compound.slice(i));
    if (!name) throw new Error("unclear selector");
    let end = i + name[0].length;
    if (compound[end] === "(") end = closing(compound, end);
    out.push(compound.slice(i, end));
    i = end;
  }
  return out;
}
const heaviest = (list) => list.map(weight).reduce((a, b) => ((a[0] - b[0] || a[1] - b[1] || a[2] - b[2]) >= 0 ? a : b));
/** Specificity: ids, classes, tags. */
export function weight(selector) {
  const total = [0, 0, 0];
  let rest = selector.trim();
  while (rest) {
    const start = lastStart(rest);
    for (const part of simples(rest.slice(start))) {
      const group = /^:(is|not|has|where)\(/.exec(part);
      if (group) { if (group[1] !== "where") heaviest(split(part.slice(group[0].length, -1).replace(/^\s*[>+~]/, ""))).forEach((n, i) => { total[i] += n; }); }
      else if (/^:(?!:)[a-z-]+\(/.test(part) && !/^:(nth-(last-)?(child|of-type)|lang|dir)\([^)]*\)$/.test(part)) throw new Error("unclear selector");
      else if (/\(.* of /.test(part)) throw new Error("unclear selector");
      else if (part[0] === "#") total[0]++;
      else if (part.startsWith("::") || /^:(before|after|first-line|first-letter)$/.test(part)) total[2]++;
      else if (/^[.[:]/.test(part)) total[1]++;
      else if (part !== "*") total[2]++;
    }
    rest = rest.slice(0, start).replace(/[\s>+~]+$/, "");
  }
  return total;
}

/** One selector without a list at its end: an equal set of selectors, or just itself. */
export function indexed(selector) {
  try {
    if (/[\\&|]/.test(selector)) return [selector];
    const start = lastStart(selector), end = simples(selector.slice(start));
    const at = end.findIndex(p => p.startsWith(":is("));
    if (at < 0 || end.some(p => /^[.#[]|^[a-z]/i.test(p))) return [selector];
    const branches = split(end[at].slice(4, -1));
    if (branches.some(b => !b || /::|:-|:(before|after|first-l)/.test(b))) return [selector];
    const most = heaviest(branches), before = selector.slice(0, start), others = end.filter((p, i) => i !== at && p !== "*").join("");
    return branches.map(branch => {
      const last = simples(branch.slice(lastStart(branch)));
      const key = last.find(p => p[0] === "#") ?? last.find(p => p[0] === ".") ?? last.find(p => /^[a-z]/i.test(p));
      const missing = (part) => weight(part).map((n, i) => most[i] - n);
      const always = (list) => ["#_", "._", "_"].map((name, i) => `:not(${name})`.repeat(list[i])).join("");
      if (key && Math.min(...missing(key)) >= 0) return `${before}${key}${key === branch ? "" : `:where(${branch})`}${always(missing(key))}${others}`;
      if (Math.min(...missing(branch)) >= 0) return `${before}:is(${branch})${always(missing(branch))}${others}`;
      // More tags but fewer classes than the heaviest part: nothing can be added, so a part that matches nothing brings the weight.
      return `${before}:is(${branch},${"#_".repeat(most[0])}${"._".repeat(most[1])}${always([0, 0, most[2]])})${others}`;
    });
  } catch { return [selector]; }
}

async function run() {
  let postcss;
  try { postcss = createRequire(import.meta.url)("postcss"); } catch { console.warn("index-css: postcss not found, CSS left as is"); return; }
  const dir = "out/_next/static";
  let rules = 0;
  for (const name of (await readdir(dir, { recursive: true })).filter(f => f.endsWith(".css"))) {
    const file = path.join(dir, name), root = postcss.parse(await readFile(file, "utf8"));
    root.walkRules(rule => {
      if (rule.parent.type === "atrule" && /keyframes/i.test(rule.parent.name)) return;
      const next = split(rule.selector).flatMap(indexed).join(",");
      if (next !== split(rule.selector).join(",")) { rule.selector = next; rules++; }
    });
    await writeFile(file, root.toString());
  }
  if (!rules) throw new Error("index-css: no selector lists found in out/_next/static");
  console.log(`index-css: ${rules} rules can now be found by class, id or tag`);
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await run();
