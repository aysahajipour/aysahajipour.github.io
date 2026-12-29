import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import vm from "node:vm";

// The site's own short addresses ("@/lib/site") and imports without an ending, as the bundler reads them.
registerHooks({
  resolve(address, context, next) {
    const full = address.startsWith("@/") ? new URL(`../src/${address.slice(2)}`, import.meta.url).href : address;
    try { return next(full, context); } catch (error) {
      if (!/^(file:|\.)/.test(full)) throw error;
      try { return next(`${full}.ts`, context); } catch { return next(`${full}/index.ts`, context); }
    }
  },
});

const { demoColours } = await import("../src/lib/demoColours.ts");
const { demos } = await import("../src/lib/demos.ts");
const { cleanPhone, normalizeDigits, phoneOk, realPhone } = await import("../src/lib/phone.ts");
const { playDemos } = await import("../src/lib/playDemos.ts");
const { safeDemoPath } = await import("../src/lib/safePath.ts");
const { orderBudgets } = await import("../src/lib/panel/orderOptions.ts");
const { usdOf } = await import("../src/lib/packages.ts");
const { themeScript } = await import("../src/app/theme.ts");

test("after sign-in only the site's own sample pages can open", () => {
  for (const good of ["/demo/", "/demo/?business=clinic&look=2", "/showcase/law/index.html", "/showcase/clinic/?look=3", "/en/demo/?business=law", "/showcase/clinic-ar/index.html"]) assert.equal(safeDemoPath(good), good);
  for (const bad of [null, "", "https://example.com/", "//example.com/", "/\\example.com", "javascript:alert(1)", "/admin/", "/de/demo/", "/en/admin/", "/en//example.com/", "/showcase/clinic/../../admin/", "/showcase/clinic/%2e%2e/%2E%2E/admin/", "/demo/\n/", "/demo/" + "a".repeat(1600)]) assert.equal(safeDemoPath(bad), null, String(bad));
});

test("phone numbers in Persian, Arabic and Latin digits", () => {
  assert.equal(normalizeDigits("۰۹۱۲ ٣٤٥"), "0912 345");
  for (const good of ["", "09123456789", "+98 912 345 6789", "0098-9123456789", "+33612345678"]) assert.ok(phoneOk(good), good);
  for (const bad of ["0912345", "12345678901234", "0912345678a"]) assert.ok(!phoneOk(bad), bad);
});

test("the sample sites need a number that can really be reached", () => {
  assert.equal(cleanPhone(" ۰۹۱۲-۳۴۵ ۶۷۸۹ "), "09123456789");
  for (const good of ["۰۹۱۲۳۴۵۶۷۸۹", "+98 912 345 6789", "+44 7700 900123"]) assert.ok(realPhone(good), good);
  for (const bad of ["", "   ", "0912", "undefined"]) assert.ok(!realPhone(bad), bad);
});

test("neighbouring sample cards never share a colour, in one order on every page", () => {
  const order = demos.map(d => d.slug);
  assert.deepEqual(playDemos.map(d => d.slug), order);
  for (const columns of [2, 3, 5]) order.forEach((slug, i) => {
    const near = [(i + 1) % columns ? i + 1 : -1, i + columns];
    for (const n of near) if (order[n]) assert.notEqual(demoColours[slug], demoColours[order[n]], `${columns} in a row: ${slug} and ${order[n]}`);
  });
});

const book = {};
for (const file of await readdir("src/i18n/words")) Object.assign(book, JSON.parse(await readFile(`src/i18n/words/${file}`, "utf8")));

test("a design has the same name on the site and inside the sample, in every language", async () => {
  for (const { slug, looks } of demos) {
    const words = JSON.parse(await readFile(`scripts/demo-words/${slug}.json`, "utf8"));
    const names = words[looks.map(l => l.name).join("|")];
    assert.ok(names, `${slug}: the three names`);
    names.forEach((line, n) => assert.deepEqual(line.split("|"), looks.map(l => book[l.name][n]), `${slug}: language ${n + 1}`));
  }
});

test("translations keep the values of the sentence and no Persian letters", () => {
  const slots = text => (text.match(/\{\d+\}/g) ?? []).sort().join();
  for (const [key, said] of Object.entries(book)) {
    assert.equal(said.length, 3, key);
    said.forEach((text, n) => {
      assert.equal(slots(text), slots(key), `${key}: ${text}`);
      if (n < 2 && !/^[یک]$|سلام"/.test(key) && !key.startsWith("len ")) assert.doesNotMatch(text, /[\u0600-\u06ff]/, key);
    });
  }
});

test("budgets in dollars follow the prices of the packages", () => {
  const [low, middle, high] = ["landing", "business", "platform"].map(usdOf);
  assert.deepEqual(orderBudgets.slice(1).map(b => book[b][0]), [`Under $${low}`, `$${low} to $${middle}`, `$${middle} to $${high}`, `Over $${high}`]);
});

test("coming back from Google goes on to the panel in the visitor's language", () => {
  for (const [lang, expected] of [["en", ["stop", "/en/account/?code=1"]], ["fa", []], ["//evil", []]]) {
    const steps = [];
    const location = { pathname: "/account/", href: "https://site/account/?code=1", search: "?code=1", hash: "", replace: to => steps.push(to) };
    const page = { location, localStorage: { getItem: key => (key === "aysa-auth-lang" ? lang : null) }, stop: () => steps.push("stop") };
    // Without a page around it the rest of the script (day and night) ends in an error, which is not what is tested here.
    try { vm.runInNewContext(themeScript, page); } catch { /* see above */ }
    assert.deepEqual(steps, expected, lang);
  }
});
