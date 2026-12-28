import assert from "node:assert/strict";
import test from "node:test";
import { indexed, split, weight } from "../scripts/index-css.mjs";

test("a list at the end of a selector becomes selectors a browser can look up", () => {
  assert.deepEqual(indexed(".page :is(.card, .note b)"), [".page .card:not(_)", ".page b:where(.note b):not(._)"]);
  assert.deepEqual(indexed(".page :is(.card, .chip)::after"), [".page .card::after", ".page .chip::after"]);
  assert.deepEqual(indexed(":is(h1, h2):not(.q h2)"), ["h1:not(.q h2)", "h2:not(.q h2)"]);
});

test("every part keeps the weight of the whole list", () => {
  for (const selector of [
    ".page :is(.card, .note b)", "html body :is(.a, .b, .faq summary, .c .d)", ".page :is(#one, .two, p)", ".x :is(.a:hover, [data-b], .c > *)",
    "html[data-theme=\"light\"] .s :is(html[data-theme=\"light\"] .w p, .x:not(.y .z))::before", ".a :is(.b:nth-child(4n+2), .c)", ".a :is(.b:has(.c), :focus-visible)",
  ]) {
    const parts = indexed(selector);
    assert.equal(parts.length, split(selector.slice(selector.indexOf(":is(") + 4, selector.lastIndexOf(")"))).length, selector);
    for (const part of parts) assert.deepEqual(weight(part), weight(selector), `${selector} -> ${part}`);
  }
});

test("what is found already, or is unclear, stays as it is", () => {
  for (const selector of ["a:is(.b, .c)", ".a :where(.b, .c)", ".a :is(.b, ::-moz-x)", ".a\\:b :is(.c, .d)", ".a:is(.b, .c) .d", ".a"]) assert.deepEqual(indexed(selector), [selector]);
});
