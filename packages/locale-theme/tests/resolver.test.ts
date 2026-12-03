import assert from "node:assert/strict";
import test from "node:test";
import { createLocaleTheme } from "../src/core/resolver.ts";
import type { LocaleThemeConfig } from "../src/core/types.ts";

process.env.NODE_ENV = "production"; // silence expected unknown-locale warnings

const base: LocaleThemeConfig = {
  defaultLocale: "en",
  defaultTheme: "theme-default",
  defaultTypography: "type-default",
  defaultDirection: "ltr",
  localeGroups: {
    latin: ["en", "de", "fr", "es"],
    arabic: ["ar", "fa", "ur"],
    cjk: ["zh", "ja", "ko"],
  },
  directionOverrides: { ar: "rtl", fa: "rtl", ur: "rtl" },
  themeOverrides: { ar: "theme-arabic" },
  typographyOverrides: { ar: "type-arabic" },
};

test("resolves the documented Arabic example", () => {
  const theme = createLocaleTheme(base).resolveTheme({ locale: "ar", page: "product-detail" });
  assert.deepEqual(theme, {
    locale: "ar",
    direction: "rtl",
    theme: "theme-arabic",
    typography: "type-arabic",
    page: "product-detail",
  });
});

test("resolves script/region hints and group themes", () => {
  const hinted = createLocaleTheme({
    ...base,
    themeOverrides: { "zh-Hant": "theme-hant" },
  });
  assert.equal(hinted.resolveTheme({ locale: "zh-TW" }).theme, "theme-hant");

  const grouped = createLocaleTheme({
    ...base,
    themeOverrides: { cjk: "theme-cjk" },
  });
  const ja = grouped.resolveTheme({ locale: "ja" });
  assert.equal(ja.theme, "theme-cjk");
  assert.equal(ja.typography, "type-cjk");
  assert.equal(ja.direction, "ltr");
});

test("resolves theme, typography and direction independently", () => {
  const engine = createLocaleTheme({
    ...base,
    themeOverrides: { de: "theme-german" },
    directionOverrides: { de: "rtl" },
  });
  assert.deepEqual(engine.resolveTheme({ locale: "de" }), {
    locale: "de",
    direction: "rtl",
    theme: "theme-german",
    typography: "type-german",
  });
});

test("full locale beats group and language mappings", () => {
  const engine = createLocaleTheme({
    ...base,
    themeOverrides: { "ar-SA": "theme-saudi", arabic: "theme-group", ar: "theme-arabic" },
  });
  assert.equal(engine.resolveTheme({ locale: "ar-SA" }).theme, "theme-saudi");
  assert.equal(engine.resolveTheme({ locale: "ar-EG" }).theme, "theme-group");
});

test("unknown locale preserves locale and uses defaults", () => {
  const engine = createLocaleTheme(base);
  assert.deepEqual(engine.resolveTheme({ locale: "xx" }), {
    locale: "xx",
    direction: "ltr",
    theme: "theme-default",
    typography: "type-default",
  });
});

test("fallbackLocale supplies mapping without replacing the input locale", () => {
  const engine = createLocaleTheme({
    ...base,
    themeOverrides: { fr: "theme-fr" },
  });
  const theme = engine.resolveTheme({ locale: "zz", fallbackLocale: "fr" });
  assert.equal(theme.locale, "zz");
  assert.equal(theme.theme, "theme-fr");
});

test("rejects invalid configuration", () => {
  assert.throws(
    () => createLocaleTheme({ ...base, defaultDirection: "auto" as "ltr" }),
    TypeError
  );
  assert.throws(
    () => createLocaleTheme({ ...base, themeOverrides: { ar: 1 as unknown as string } }),
    TypeError
  );
  assert.throws(
    () => createLocaleTheme({ ...base, localeGroups: { cjk: "zh" as unknown as string[] } }),
    TypeError
  );
});

test("output context is immutable and omits page when absent", () => {
  const theme = createLocaleTheme(base).resolveTheme({ locale: "ar" });
  assert.equal(Object.isFrozen(theme), true);
  assert.equal("page" in theme, false);
});
