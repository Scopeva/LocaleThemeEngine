import assert from "node:assert/strict";
import test from "node:test";
import { getThemeContext } from "../src/astro/context.ts";
import type { ThemeContext } from "../src/core/types.ts";

const theme: ThemeContext = {
  locale: "ar",
  direction: "rtl",
  theme: "theme-arabic",
  typography: "type-arabic",
  page: "home",
};

test("reads a valid theme context from Astro.locals", () => {
  assert.deepEqual(getThemeContext({ lang: "ar", theme }), theme);
});

test("throws a helpful error for a missing or invalid context", () => {
  assert.throws(() => getThemeContext({ lang: "ar" }), /Astro\.locals/);
  assert.throws(() => getThemeContext({ theme: { locale: "ar" } }), /Astro\.locals/);
});

test("returns an immutable context", () => {
  assert.equal(Object.isFrozen(getThemeContext({ theme })), true);
});
