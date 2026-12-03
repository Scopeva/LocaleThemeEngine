/** Public data contract. See docs/api-contract.md. */

export type TextDirection = "ltr" | "rtl";

export interface LocaleThemeDefinition {
  theme?: string;
  typography?: string;
  direction?: TextDirection;
}

export interface LocaleThemeConfig {
  defaultLocale: string;
  defaultTheme: string;
  defaultTypography: string;
  defaultDirection: TextDirection;

  locales?: Record<string, LocaleThemeDefinition>;
  localeGroups?: Record<string, string[]>;
  directionOverrides?: Record<string, TextDirection>;
  typographyOverrides?: Record<string, string>;
  themeOverrides?: Record<string, string>;
  aliases?: Record<string, string>;
}

export interface LocaleInput {
  locale: string;
  fallbackLocale?: string;
}

export interface ResolveThemeOptions extends LocaleInput {
  page?: string;
}

export interface ThemeContext {
  locale: string;
  direction: TextDirection;
  theme: string;
  typography: string;
  page?: string;
}

export interface LocaleThemeEngine {
  resolveTheme(options: ResolveThemeOptions): ThemeContext;
}
