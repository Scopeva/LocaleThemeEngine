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
  localeGroups: { cjk: ["zh"] },
  themeOverrides: { cjk: "theme-cjk" },
};

test("a locale unknown at build time resolves through its group without rebuilding", () => {
  const engine = createLocaleTheme(config); // created once, before the locale exists in CMS
  const theme = engine.resolveTheme({ locale: "zh-HK" });
  assert.equal(theme.locale, "zh-HK");
  assert.equal(theme.theme, "theme-cjk");
  assert.equal(theme.typography, "type-cjk");
});

test("a truly unknown CMS locale falls back without replacing its locale", () => {
  const engine = createLocaleTheme(config);
  const theme = engine.resolveTheme({ locale: "vi" });
  assert.equal(theme.locale, "vi");
  assert.equal(theme.theme, "theme-default");
  assert.equal(theme.direction, "ltr");
});
