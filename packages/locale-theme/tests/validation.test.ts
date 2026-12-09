import assert from "node:assert/strict";
import test from "node:test";
import { createLocaleTheme } from "../src/core/resolver.ts";
import type { LocaleThemeConfig } from "../src/core/types.ts";

process.env.NODE_ENV = "production";

const base: LocaleThemeConfig = {
  defaultLocale: "en",
  defaultTheme: "theme-default",
  defaultTypography: "type-default",
  defaultDirection: "ltr",
};

test("rejects empty override values", () => {
  assert.throws(() => createLocaleTheme({ ...base, themeOverrides: { ar: "" } }), TypeError);
  assert.throws(() => createLocaleTheme({ ...base, typographyOverrides: { ar: "" } }), TypeError);
  assert.throws(
    () => createLocaleTheme({ ...base, directionOverrides: { ar: "" as "ltr" } }),
    TypeError
  );
});

test("rejects empty alias and definition values", () => {
  assert.throws(() => createLocaleTheme({ ...base, aliases: { iw: "" } }), TypeError);
  assert.throws(() => createLocaleTheme({ ...base, locales: { ar: { theme: "" } } }), TypeError);
  assert.throws(
    () => createLocaleTheme({ ...base, locales: { ar: { typography: "" } } }),
    TypeError
  );
});
