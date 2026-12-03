import assert from "node:assert/strict";
import test from "node:test";
import { createLocaleTheme } from "../src/core/resolver.ts";
import type { LocaleThemeConfig } from "../src/core/types.ts";

process.env.NODE_ENV = "production";

const config: LocaleThemeConfig = {
  defaultLocale: "en",
  defaultTheme: "theme-default",
  defaultTypography: "type-default",
  defaultDirection: "ltr",
  localeGroups: { cjk: ["zh"], arabic: ["ar"] },
  directionOverrides: { ar: "rtl" },
  themeOverrides: { ar: "theme-arabic", cjk: "theme-cjk" },
};

test("concurrent requests do not pollute each other", async () => {
  const engine = createLocaleTheme(config);
  const locales = ["ar", "zh-TW", "de", "ar-SA", "xx", "zh-CN", "fr"];
  const expected: Record<string, { theme: string; direction: "ltr" | "rtl"; locale: string }> = {
    ar: { theme: "theme-arabic", direction: "rtl", locale: "ar" },
    "zh-TW": { theme: "theme-cjk", direction: "ltr", locale: "zh-TW" },
    de: { theme: "theme-default", direction: "ltr", locale: "de" },
    "ar-SA": { theme: "theme-arabic", direction: "rtl", locale: "ar-SA" },
    xx: { theme: "theme-default", direction: "ltr", locale: "xx" },
    "zh-CN": { theme: "theme-cjk", direction: "ltr", locale: "zh-CN" },
    fr: { theme: "theme-default", direction: "ltr", locale: "fr" },
  };

  const results = await Promise.all(
    locales.flatMap((locale) =>
      Array.from({ length: 20 }, () => Promise.resolve().then(() => engine.resolveTheme({ locale })))
    )
  );

  for (const result of results) {
    assert.deepEqual(
      { theme: result.theme, direction: result.direction, locale: result.locale },
      expected[result.locale]
    );
  }
});

test("engine and config remain immutable", () => {
  const before = JSON.stringify(config);
  const engine = createLocaleTheme(config);
  engine.resolveTheme({ locale: "ar" });
  assert.equal(JSON.stringify(config), before);
  assert.equal(Object.isFrozen(engine), true);
});
