// The sample sites are written once, in Persian (public/showcase/<slug>). This step writes the same sites in the
// site's other languages next to them, as public/showcase/<slug>-en, -fr and -ar (not kept in git; made before
// `next build` and `next dev`). Every Persian text in the HTML and in app.js is looked up in
// scripts/demo-words/<slug>.json: { "متن فارسی": ["English", "Français", "العربية"] }. {0}, {1}… stand for the
// values the script puts in at that place, and a translation may move them. A text without a translation stops the build.
// English and French pages read from the left, so what the style sheets say about left and right is mirrored.
//
// `node scripts/translate-demos.mjs --list <slug>` prints the texts of one sample that still have no translation.
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const postcss = require("postcss");

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../public/showcase");
const wordsDir = path.join(here, "demo-words");

export const LANGS = ["en", "fr", "ar"];
const LOCALE = { en: "en-US", fr: "fr-FR", ar: "ar-EG" };
const OG = { en: "en_US", fr: "fr_FR", ar: "ar_AR" };
const PERSIAN = /[\u0600-\u06ff]/;
const LETTER = /[\u0621-\u064a\u066e-\u06d3\u06fa-\u06ff]/;
const ALL_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Persian digits and number signs, as each language writes them. */
export function digits(text, lang) {
  if (lang === "ar") return text.replace(/[۰-۹]/g, d => "٠١٢٣٤٥٦٧٨٩"[ALL_DIGITS.indexOf(d)]);
  return text.replace(/[۰-۹]/g, d => ALL_DIGITS.indexOf(d)).replace(/٬/g, lang === "fr" ? "\u202f" : ",").replace(/٫/g, lang === "fr" ? "," : ".").replace(/٪/g, "%").replace(/،/g, ",").replace(/؛/g, ";").replace(/؟/g, "?");
}

/** A Persian calendar year on its own, such as ۱۴۰۴, as the year most of it falls in. */
const year = (text, lang) => {
  const y = String(Number(digits(text, "en")) + 621);
  return lang === "ar" ? y.replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]) : y;
};

/** One text: surrounding spaces stay, inner line breaks do not count. `say` gives the translation of the key. */
function phrase(raw, say) {
  if (!PERSIAN.test(raw)) return raw;
  const [, before, body, after] = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
  return before + say(body.replace(/\s+/g, " ")) + after;
}

/** Icons that point where reading goes on (or back): each turns into its mirror image in a left-to-right page. */
const ARROWS = [["M15 6l-6 6 6 6", "M9 6l6 6-6 6"], ["M14.5 6l-6 6 6 6", "M9.5 6l6 6-6 6"], ["M15 5l-7 7 7 7", "M9 5l7 7-7 7"], ["M10 3L5 8l5 5", "M6 3l5 5-5 5"], ["M19 12H5m5-5-5 5 5 5", "M5 12h14m-5-5 5 5-5 5"], ["M19 12H5m6-6-6 6 6 6", "M5 12h14m-6-6 6 6-6 6"]];
const TURNED = new Map(ARROWS.flatMap(([a, b]) => [[a, b], [b, a]]));
const turn = text => text.replace(/ d="([^"]+)"/g, (all, d) => (TURNED.has(d) ? ` d="${TURNED.get(d)}"` : all));

/** HTML, or a piece of it inside a script: texts between the tags and the values inside them. */
function markup(html, say) {
  return html.split(/(<!--[\s\S]*?-->|<style[\s\S]*?<\/style>|<\/?[a-zA-Z](?:"[^"]*"|'[^']*'|[^>"'])*>)/).map(part => {
    if (!PERSIAN.test(part) || part.startsWith("<!--") || part.startsWith("<style")) return part;
    if (!/^<\/?[a-zA-Z]/.test(part)) return phrase(part, say);
    return part.replace(/(=\s*)("([^"]*)"|'([^']*)')/g, (all, eq, quoted, a, b) => {
      const value = a ?? b;
      return PERSIAN.test(value) ? eq + quoted[0] + phrase(value, say).replaceAll(quoted[0], quoted[0] === '"' ? "&quot;" : "&#39;") + quoted[0] : all;
    });
  }).join("");
}

const slot = i => String.fromCharCode(0xe000 + i);
const named = text => text.replace(/[\ue000-\uf8ff]/g, c => `{${c.charCodeAt(0) - 0xe000}}`);
const slotted = text => text.replace(/\{(\d+)\}/g, (_, n) => slot(Number(n)));

function script(source, say, lang) {
  const file = ts.createSourceFile("app.js", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const ltr = lang !== "ar";
  const text = value => (/<\/?[a-zA-Z!]|>/.test(value) ? markup(value, key => slotted(say(named(key)))) : phrase(value, key => slotted(say(named(key)))));
  function literal(value) {
    if (value === ALL_DIGITS || value === "٠١٢٣٤٥٦٧٨٩") return value;
    if (value === "fa") return lang;
    if (/^fa-IR/.test(value)) return LOCALE[lang];
    if (value === "en-US-u-ca-persian-nu-latn") return "en-US-u-ca-gregory-nu-latn";
    if (ltr && value === "ArrowLeft") return "ArrowRight";
    if (ltr && value === "ArrowRight") return "ArrowLeft";
    if (ltr && value === "rtl") return "ltr";
    const drawn = ltr ? turn(value) : value;
    return PERSIAN.test(drawn) ? text(drawn) : drawn;
  }
  function print(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      // "۰۱۲۳۴۵۶۷۸۹"[d] writes a digit, .indexOf(d) reads one that a visitor typed: only the first follows the language.
      if (node.text === ALL_DIGITS && ts.isElementAccessExpression(node.parent)) return JSON.stringify(lang === "ar" ? "٠١٢٣٤٥٦٧٨٩" : "0123456789");
      const now = literal(node.text);
      return now === node.text ? node.getText(file) : JSON.stringify(now);
    }
    if (ts.isIdentifier(node) && ts.isPropertyAssignment(node.parent) && node.parent.name === node) {
      if (ltr && /^Arrow(Left|Right)$/.test(node.text)) return node.text === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
      if (PERSIAN.test(node.text)) return JSON.stringify(literal(node.text));
    }
    if (ts.isTemplateExpression(node)) {
      const plain = node.head.text + node.templateSpans.map((s, i) => slot(i) + s.literal.text).join("");
      const joined = ltr ? turn(plain) : plain;
      const values = node.templateSpans.map(s => print(s.expression));
      const said = PERSIAN.test(joined) ? text(joined) : joined;
      const safe = said.replace(/[\\`]/g, "\\$&").replace(/\$\{/g, "\\${");
      return "`" + safe.replace(/[\ue000-\uf8ff]/g, c => "${" + values[c.charCodeAt(0) - 0xe000] + "}") + "`";
    }
    let out = "", at = node.getStart(file);
    const start = at;
    ts.forEachChild(node, child => {
      const from = child.getStart(file), to = child.getEnd();
      if (from < at) return;
      out += source.slice(at, from) + print(child);
      at = to;
    });
    return at === start ? node.getText(file) : out + source.slice(at, node.getEnd());
  }
  return source.slice(0, file.getStart(file)) + print(file) + source.slice(file.getEnd());
}

const swap = text => text.replace(/\b(left|right)\b/g, side => (side === "left" ? "right" : "left"));
const negated = value => (/^0[a-z%]*$/.test(value.trim()) ? value : value.trim().startsWith("-") ? value.trim().slice(1) : value.trim().startsWith("calc") || value.includes("var(") ? `calc(-1 * ${value.trim()})` : `-${value.trim()}`);
/** "1px 2px 3px 4px" as its four parts; brackets stay whole. */
const parts = value => value.trim().match(/(?:[^\s()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+/g) ?? [];
const sides = value => { const [top, right, bottom, left, ...rest] = parts(value); return left === undefined ? value : [top, left, bottom, right, ...rest].join(" "); };
const corners = value => value.split("/").map(half => { const [a, b, c, d] = parts(half); return d ? [b, a, d, c].join(" ") : half.trim(); }).join(" / ");
/** Left and right change places. Rules that are about left-to-right text itself stay as they are. */
export function mirror(css) {
  const tree = postcss.parse(css);
  tree.walkDecls(decl => {
    if (decl.parent.nodes?.some(n => n.prop === "direction" && n.value.includes("ltr"))) return;
    if (decl.parent.nodes?.some(n => n.type === "comment" && /keep-side/.test(n.text))) return;
    // Two borders turned by 45 degrees draw a tick or an arrow that points down: the same from both sides.
    if (/^(border|transform)/.test(decl.prop) && decl.parent.nodes?.some(n => /^(transform|rotate)$/.test(n.prop) && /^(rotate\()?-?45deg/.test(n.value))) return;
    if (/^(margin|padding|inset|border-width|scroll-(margin|padding))$/.test(decl.prop) && !decl.value.includes("/")) decl.value = sides(decl.value);
    if (decl.prop === "border-radius") decl.value = corners(decl.value);
    if (decl.prop === "clip-path") decl.value = decl.value.replace(/^inset\(([\s\S]*)\)$/, (_, inside) => { const [box, round] = inside.split(/\sround\s/); return `inset(${sides(box)}${round ? ` round ${round}` : ""})`; });
    if (decl.prop === "box-shadow") decl.value = decl.value.replace(/^-?\d+px(?= )/, negated);
    if (/^(background|--)/.test(decl.prop) && decl.value.includes("gradient(")) decl.value = swap(decl.value.replace(/\((90|270)deg/g, (_, a) => `(${360 - a}deg`));
    if (/^(left|right|((scroll-)?(margin|padding)|border)-(left|right)(-\w+)?|border-(top|bottom)-(left|right)-radius)$/.test(decl.prop)) decl.prop = swap(decl.prop);
    if (decl.prop === "direction") decl.value = decl.value.replace("rtl", "ltr");
    if (/^(text-align|float|clear)$/.test(decl.prop)) decl.value = swap(decl.value);
    if (/^(background(-position|-image)?|transform-origin|object-position|(-webkit-)?mask(-image)?)$/.test(decl.prop) && !decl.value.includes("gradient(") && !/url\([^)]*(left|right)/.test(decl.value)) decl.value = swap(decl.value);
    if (decl.prop === "translate" && !/^(none|inherit)/.test(decl.value)) { const [x, ...rest] = parts(decl.value); decl.value = [negated(x), ...rest].join(" "); }
    if (/^(transform|translate)$/.test(decl.prop)) decl.value = decl.value.replace(/translateX\(((?:[^()]|\([^()]*\))*)\)/g, (_, x) => `translateX(${negated(x)})`).replace(/translate(3d)?\(((?:[^(),]|\([^()]*\))+)/g, (_, d, x) => `translate${d ?? ""}(${negated(x)}`);
  });
  return tree.toString().replaceAll('[dir="ltr"]', '[dir="ltr"]:not(html)');
}

/** The words and the numbering that a style sheet writes itself. */
function styles(css, say, lang) {
  const tree = postcss.parse(lang === "ar" ? css : mirror(css));
  tree.walkDecls("content", decl => {
    decl.value = decl.value.replace(/"([^"]*)"/g, (all, text) => (LETTER.test(text) ? `"${phrase(text, say)}"` : all)).replace(/, ?persian\)/g, lang === "ar" ? ", arabic-indic)" : ")");
  });
  return tree.toString();
}

const page = (html, lang) => (lang === "ar" ? html : turn(html))
  .replace(/<html([^>]*?) lang="fa" dir="rtl"/, `<html$1 lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"`)
  .replace('content="fa_IR"', `content="${OG[lang]}"`);

export async function samples() {
  const found = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || /-(en|fr|ar)$/.test(entry.name)) continue;
    const files = await readdir(path.join(root, entry.name));
    if (files.includes("app.js")) found.push({ slug: entry.name, files });
  }
  return found;
}

/** Every text of a sample, in the order in which it is written. */
export async function texts(slug) {
  const keys = new Set(), collect = key => { if (LETTER.test(key)) keys.add(key); return key; };
  markup(await readFile(path.join(root, slug, "index.html"), "utf8"), collect);
  script(await readFile(path.join(root, slug, "app.js"), "utf8"), collect, "ar");
  for (const file of await readdir(path.join(root, slug))) if (file.endsWith(".css")) styles(await readFile(path.join(root, slug, file), "utf8"), collect, "ar");
  return [...keys];
}

/** French puts a space before ? ! : ; and the sign may not fall onto a line of its own. */
export const spaced = (text, lang) => (lang === "fr" ? text.replace(/ (?=[?!:;»])/g, "\u00a0") : text);

export const words = async slug => {
  try { return JSON.parse(await readFile(path.join(wordsDir, `${slug}.json`), "utf8")); } catch (e) { if (e.code === "ENOENT") return {}; throw e; }
};

async function write(slug, files) {
  const book = await words(slug), missing = new Set();
  for (const [n, lang] of LANGS.entries()) {
    const say = key => {
      if (book[key]) return spaced(book[key][n], lang);
      if (/^۱[۳۴][۰-۹]{2}$/.test(key)) return year(key, lang);
      if (!LETTER.test(key)) return digits(key, lang);
      missing.add(key);
      return key;
    };
    const dir = path.join(root, `${slug}-${lang}`);
    await rm(dir, { recursive: true, force: true });
    await mkdir(dir, { recursive: true });
    for (const file of files) {
      const from = path.join(root, slug, file), to = path.join(dir, file);
      if (file === "index.html") await writeFile(to, markup(page(await readFile(from, "utf8"), lang), say));
      else if (file === "app.js") await writeFile(to, script(await readFile(from, "utf8"), say, lang));
      else if (file.endsWith(".css")) await writeFile(to, styles(await readFile(from, "utf8"), say, lang));
      else await cp(from, to);
    }
  }
  return [...missing];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const list = process.argv.indexOf("--list");
  if (list > 0) {
    const slug = process.argv[list + 1], book = await words(slug);
    for (const key of await texts(slug)) if (!book[key]) console.log(key);
  } else {
    let short = 0;
    const all = await samples();
    for (const { slug, files } of all) {
      const missing = await write(slug, files);
      short += missing.length;
      if (missing.length) console.error(`translate-demos: ${slug} has ${missing.length} texts without a translation:\n  ${missing.slice(0, 20).join("\n  ")}`);
    }
    if (short) process.exit(1);
    console.log(`translate-demos: ${all.length} sample sites written in ${LANGS.join(", ")}`);
  }
}
