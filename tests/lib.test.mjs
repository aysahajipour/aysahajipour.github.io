import assert from "node:assert/strict";
import test from "node:test";
import { demoColours } from "../src/lib/demoColours.ts";
import { demos } from "../src/lib/demos.ts";
import { normalizeDigits, phoneOk } from "../src/lib/phone.ts";
import { playDemos } from "../src/lib/playDemos.ts";
import { safeDemoPath } from "../src/lib/safePath.ts";

test("after sign-in only the site's own sample pages can open", () => {
  for (const good of ["/demo/", "/demo/?business=clinic&look=2", "/showcase/law/index.html", "/showcase/clinic/?look=3"]) assert.equal(safeDemoPath(good), good);
  for (const bad of [null, "", "https://example.com/", "//example.com/", "/\\example.com", "javascript:alert(1)", "/admin/", "/showcase/clinic/../../admin/", "/showcase/clinic/%2e%2e/%2E%2E/admin/", "/demo/\n/", "/demo/" + "a".repeat(1600)]) assert.equal(safeDemoPath(bad), null, String(bad));
});

test("phone numbers in Persian, Arabic and Latin digits", () => {
  assert.equal(normalizeDigits("۰۹۱۲ ٣٤٥"), "0912 345");
  for (const good of ["", "09123456789", "+98 912 345 6789", "0098-9123456789", "+33612345678"]) assert.ok(phoneOk(good), good);
  for (const bad of ["0912345", "12345678901234", "0912345678a"]) assert.ok(!phoneOk(bad), bad);
});

test("neighbouring sample cards never share a colour, in one order on every page", () => {
  const order = demos.map(d => d.slug);
  assert.deepEqual(playDemos.map(d => d.slug), order);
  for (const columns of [2, 3, 5]) order.forEach((slug, i) => {
    const near = [(i + 1) % columns ? i + 1 : -1, i + columns];
    for (const n of near) if (order[n]) assert.notEqual(demoColours[slug], demoColours[order[n]], `${columns} in a row: ${slug} and ${order[n]}`);
  });
});
