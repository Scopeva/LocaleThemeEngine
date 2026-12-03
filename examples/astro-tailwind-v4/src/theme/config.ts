import type { LocaleThemeConfig } from "@scopeva/locale-theme";

// Project-owned settings. Only actual exceptions are defined here.
const config: LocaleThemeConfig = {
  defaultLocale: "en",
  defaultTheme: "theme-default",
  defaultTypography: "type-default",
  defaultDirection: "ltr",

  localeGroups: {
    arabic: ["ar", "fa", "ur"],
    cjk: ["zh", "ja", "ko"],
  },

  directionOverrides: {
    ar: "rtl",
    fa: "rtl",
    ur: "rtl",
  },

  themeOverrides: {
    ar: "theme-arabic",
    cjk: "theme-cjk",
  },

  typographyOverrides: {
    ar: "type-arabic",
    cjk: "type-cjk",
  },
};

export default config;
