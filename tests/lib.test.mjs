import assert from "node:assert/strict";
import test from "node:test";
import { normalizeDigits, phoneOk } from "../src/lib/phone.ts";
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
