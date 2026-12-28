// The pages are written once, in Persian (src/app/(fa) and the parts they use). This step writes them in the site's
// other languages: src/app/en, fr and ar hold the pages, src/editions the parts. Neither is kept in git; both are made
// before `next build`, `next dev`, the type check and the tests.
// A part is copied when it has Persian text in it, asks which language it is in (src/i18n/edition.ts), or uses a part
// that is copied. Everything else is shared by all languages. Every Persian text is looked up in src/i18n/words/*.json:
// { "متن فارسی": ["English", "Français", "العربية"] }. {0}, {1}… stand for the values and tags inside the sentence, and a
// translation may move them. A text without a translation stops the build.
// Not translated: names of properties, `fa:` and `ar:` next to an `en:` that is already written, and statements under a
// comment with "keep-persian" (what the database holds). A statement under "filled-in" gets those words with their
// translations, so that a page can show what the database holds.
// Style sheets written for right-to-left pages only (ONE_WAY) are mirrored for English and French.
//
// `node scripts/translate-app.mjs --list` prints the texts that still have no translation, by file.
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { digits, LANGS, mirror, spaced } from "./translate-demos.mjs";

const ts = createRequire(import.meta.url)("typescript");
const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
const PAGES = "app/(fa)/", EDITION = "i18n/edition.ts", WORDS = path.join(src, "i18n/words");
const ONE_WAY = /^app\/(\(fa\)\/.+|_panel\/.+|play-stage|signup-prompt)\.css$/;
/** Written in all four languages already, one next to the other: these take the language as a value. */
const SHARED = /^(i18n\/(index|config|dictionaries\/.+)|lib\/(site|skills|projects|resume|needs|tech|packages|woodzy|workExtras|testimonials|sections)|app\/(BriefOptionPicker|Capabilities|CurrencyToggle|NeedsBuilder|PhoneNav|ProjectBrief|RealProjects|ResumeSection|RootShell|SoundToggle|Testimonials|WorkPage|_legal\/.+))\.tsx?$/;
const PERSIAN = /[\u0600-\u06ff]/;
const LETTER = /[\u0621-\u064a\u066e-\u06d3\u06fa-\u06ff]/;

const slot = i => String.fromCharCode(0xe000 + i);
const named = text => text.replace(/[\ue000-\uf8ff]/g, c => `{${c.charCodeAt(0) - 0xe000}}`);
const slotted = text => text.replace(/\{(\d+)\}/g, (_, n) => slot(Number(n)));
const ENTITIES = { "&nbsp;": "\u00a0", "&lt;": "<", "&gt;": ">", "&amp;": "&", "&quot;": '"' };

/** The file in src that an import means, or null for a package. */
function resolve(from, name) {
  const base = name.startsWith("@/") ? name.slice(2) : name.startsWith(".") ? path.posix.join(path.posix.dirname(from), name) : null;
  if (base === null) return null;
  return ["", ".ts", ".tsx", "/index.ts"].map(end => base + end).find(f => /\.\w+$/.test(f) && existsSync(path.join(src, f))) ?? null;
}

const parse = (file, source) => ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
const isImport = node => ts.isStringLiteral(node) && (ts.isImportDeclaration(node.parent) || ts.isExportDeclaration(node.parent) || (ts.isCallExpression(node.parent) && node.parent.expression.kind === ts.SyntaxKind.ImportKeyword));

/** Text between tags as React shows it: line breaks and the spaces around them do not count. */
function shown(raw) {
  const lines = raw.split("\n");
  return lines.map((line, i) => (i ? line.trimStart() : line)).map((line, i) => (i < lines.length - 1 ? line.trimEnd() : line)).filter(Boolean).join(" ").replace(/&\w+;/g, e => ENTITIES[e] ?? e);
}

/** Writes one file again: `say` gives the text for a Persian one, `link` the new address of an import. */
function rewrite(name, source, say, link, lang) {
  const file = parse(name, source);
  const text = value => value.split("\n").map(line => {
    if (!PERSIAN.test(line)) return line;
    const [, before, body, after] = line.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return before + slotted(say(named(body))) + after;
  }).join("\n");
  const note = statement => source.slice(statement.getFullStart(), statement.getStart(file));
  /** The words of all statements that stay Persian. */
  function stored() {
    const found = new Set();
    const look = node => { if (ts.isStringLiteral(node) && LETTER.test(node.text)) found.add(node.text); ts.forEachChild(node, look); };
    file.statements.filter(s => /keep-persian/.test(note(s))).forEach(look);
    return [...found];
  }
  /** fa: "…" or ar: "…" beside an en: "…" that is written already. */
  const localized = node => {
    if (!ts.isPropertyAssignment(node) || !/^(fa|ar)$/.test(node.name.getText(file))) return false;
    const en = node.parent.properties.find(p => ts.isPropertyAssignment(p) && p.name.getText(file) === "en");
    return Boolean(en) && !LETTER.test(en.initializer.getText(file));
  };
  const hasTag = node => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node) || Boolean(ts.forEachChild(node, child => hasTag(child) || undefined));
  const braces = value => `{${JSON.stringify(value)}}`;

  /** A sentence with values and tags in it is one text, so that a translation can put them in its own order. */
  function children(node) {
    const list = node.children.filter(c => !(ts.isJsxExpression(c) && !c.expression)).map(c => (ts.isJsxText(c) ? { text: shown(c.text) } : { node: c })).filter(c => c.node || c.text);
    let from = 0, till = list.length;
    while (from < till && list[from].node && hasTag(list[from].node)) from++;
    while (till > from && list[till - 1].node && hasTag(list[till - 1].node)) till--;
    const inside = list.slice(from, till), values = [];
    const whole = inside.map(c => (c.text !== undefined ? c.text : slot(values.push(print(c.node)) - 1))).join("");
    const [, before, body, after] = whole.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const said = before + slotted(say(named(body))) + after;
    const middle = said.split(/([\ue000-\uf8ff])/).filter(Boolean).map(part => (/[\ue000-\uf8ff]/.test(part) ? values[part.charCodeAt(0) - 0xe000] : braces(part))).join("");
    return list.slice(0, from).map(c => print(c.node)).join("") + middle + list.slice(till).map(c => print(c.node)).join("");
  }

  function print(node) {
    if (node.parent === file && /keep-persian/.test(note(node))) return node.getText(file);
    if (node.parent === file && /filled-in/.test(note(node))) return node.getText(file).replace("{}", () => `{${stored().map(key => `${JSON.stringify(key)}: ${JSON.stringify(say(key))}`).join(", ")}}`);
    if (localized(node)) return node.getText(file);
    if (isImport(node)) { const next = link(node.text); return next ? JSON.stringify(next) : node.getText(file); }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (!PERSIAN.test(node.text) || (ts.isPropertyAssignment(node.parent) && node.parent.name === node)) return node.getText(file);
      const now = JSON.stringify(text(node.text));
      return ts.isJsxAttribute(node.parent) ? `{${now}}` : now;
    }
    if (ts.isTemplateExpression(node)) {
      const values = node.templateSpans.map(s => print(s.expression));
      const said = text(node.head.text + node.templateSpans.map((s, i) => slot(i) + s.literal.text).join(""));
      return "`" + said.replace(/[\\`]/g, "\\$&").replace(/\$\{/g, "\\${").replace(/[\ue000-\uf8ff]/g, c => "${" + values[c.charCodeAt(0) - 0xe000] + "}") + "`";
    }
    if (ts.isJsxText(node)) return PERSIAN.test(node.text) ? braces(text(shown(node.text))) : node.getFullText(file);
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      const [open, close] = ts.isJsxElement(node) ? [node.openingElement, node.closingElement] : [node.openingFragment, node.closingFragment];
      if (node.children.some(c => ts.isJsxText(c) && LETTER.test(c.text))) return print(open) + children(node) + close.getText(file);
    }
    let out = "", at = node.getStart(file);
    const start = at;
    ts.forEachChild(node, child => {
      const from = ts.isJsxText(child) ? child.getFullStart() : child.getStart(file), end = child.getEnd();
      if (from < at) return;
      out += source.slice(at, from) + print(child);
      at = end;
    });
    return at === start ? node.getText(file) : out + source.slice(at, node.getEnd());
  }
  const done = source.slice(0, file.getStart(file)) + print(file) + source.slice(file.getEnd());
  return name === EDITION ? done.replace('LANG = "fa"', `LANG = "${lang}"`) : done;
}

/** Every file the pages use, its imports, and which of them need a copy. */
async function plan() {
  const files = new Map(), queue = (await readdir(path.join(src, PAGES), { recursive: true, withFileTypes: true }))
    .filter(e => e.isFile() && /\.tsx?$/.test(e.name)).map(e => path.relative(src, path.join(e.parentPath, e.name)));
  const pages = new Set(queue);
  while (queue.length) {
    const name = queue.pop();
    if (files.has(name)) continue;
    const source = await readFile(path.join(src, name), "utf8"), uses = [], says = new Set();
    files.set(name, { source, uses, says });
    rewrite(name, source, key => { if (LETTER.test(key)) says.add(key); return key; }, address => { const to = resolve(name, address); if (to) uses.push(to); return null; }, "fa");
    queue.push(...uses.filter(f => /\.tsx?$/.test(f)));
  }
  const copied = new Set([...files.keys()].filter(f => pages.has(f) || f === EDITION || (files.get(f).says.size && !SHARED.test(f))));
  for (let more = true; more;) {
    more = false;
    for (const [name, { uses }] of files) if (!copied.has(name) && !SHARED.test(name) && uses.some(f => copied.has(f))) { copied.add(name); more = true; }
  }
  return { files, copied };
}

const place = (name, lang) => (name.startsWith(PAGES) ? `app/${lang}/${name.slice(PAGES.length)}` : `editions/${lang}/${name}`);

export async function words() {
  const book = {};
  for (const file of (existsSync(WORDS) ? await readdir(WORDS) : []).sort()) Object.assign(book, JSON.parse(await readFile(path.join(WORDS, file), "utf8")));
  return book;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { files, copied } = await plan(), book = await words();
  if (process.argv.includes("--list")) {
    const seen = new Set();
    for (const name of [...copied].sort()) {
      const left = [...files.get(name).says].filter(key => !book[key] && !seen.has(key));
      left.forEach(key => seen.add(key));
      console.log(`## ${name}${left.length ? "\n" + left.join("\n") : ""}`);
    }
  } else {
    const missing = new Map(), mirrored = new Set();
    await rm(path.join(src, "editions"), { recursive: true, force: true });
    for (const [n, lang] of LANGS.entries()) {
      await rm(path.join(src, "app", lang), { recursive: true, force: true });
      for (const name of copied) {
        const say = key => {
          if (book[key]) return /reelCodes/.test(name) ? book[key][n] : spaced(book[key][n], lang);
          if (LETTER.test(key)) missing.set(key, name);
          return digits(key, lang);
        };
        const link = address => {
          const to = resolve(name, address);
          if (!to) return null;
          if (lang !== "ar" && ONE_WAY.test(to)) { mirrored.add(to); return `@/editions/ltr/${to}`; }
          return `@/${(copied.has(to) ? place(to, lang) : to).replace(/(\/index)?\.tsx?$/, "")}`;
        };
        const target = path.join(src, place(name, lang));
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, rewrite(name, files.get(name).source, say, link, lang));
      }
    }
    for (const name of mirrored) {
      const target = path.join(src, "editions/ltr", name);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, mirror(await readFile(path.join(src, name), "utf8")));
    }
    if (missing.size) {
      console.error(`translate-app: ${missing.size} texts without a translation:\n  ${[...missing].slice(0, 20).map(([key, name]) => `${name}: ${key}`).join("\n  ")}`);
      process.exit(1);
    }
    console.log(`translate-app: ${copied.size} files written in ${LANGS.join(", ")}`);
  }
}
