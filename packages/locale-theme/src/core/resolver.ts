/** Stateless theme resolver: each call depends only on config + inputs. */

import { normalizeLocale } from "./normalize.ts";
import { getCandidateKeys } from "./locale-matcher.ts";
import { definitionMap, validateAndNormalizeConfig } from "./validator.ts";
import type {
  LocaleThemeConfig,
  LocaleThemeEngine,
  ResolveThemeOptions,
  ThemeContext,
} from "./types.ts";

declare const console: { warn: (message: string) => void } | undefined;

function pick<T extends string>(candidates: string[], sources: Array<Record<string, T>>): T | undefined {
  for (const key of candidates) {
    for (const source of sources) {
      const value = source[key];
      if (value !== undefined) return value;
    }
  }
  return undefined;
}

function isProduction(): boolean {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.NODE_ENV === "production";
}

function warnUnknown(locale: string): void {
  if (isProduction()) return;
  console?.warn(`[locale-theme] Unknown locale "${locale}"; using default theme context.`);
}

export function createLocaleTheme(config: LocaleThemeConfig): LocaleThemeEngine {
  const normalized = validateAndNormalizeConfig(config);
  const themeDefinitions = definitionMap(normalized, "theme");
  const typographyDefinitions = definitionMap(normalized, "typography");
  const directionDefinitions = definitionMap(normalized, "direction");

  const engine: LocaleThemeEngine = {
    resolveTheme(options: ResolveThemeOptions): ThemeContext {
      if (!options || typeof options.locale !== "string") {
        throw new TypeError("resolveTheme requires a locale string");
      }

      const locale = normalizeLocale(options.locale, normalized.aliases);
      const candidates = getCandidateKeys(locale, normalized, options.fallbackLocale);

      const theme = pick(candidates, [normalized.themeOverrides, themeDefinitions])
        ?? normalized.defaultTheme;

      // "Theme 对应 Typography": theme-default keeps the configured typography;
      // other theme-{name} keys imply type-{name} when no explicit mapping exists.
      const themeTypography = theme !== normalized.defaultTheme && theme.startsWith("theme-")
        ? `type-${theme.slice("theme-".length)}`
        : undefined;

      const typography = pick(candidates, [normalized.typographyOverrides, typographyDefinitions])
        ?? themeTypography
        ?? normalized.defaultTypography;

      const direction = pick(candidates, [normalized.directionOverrides, directionDefinitions])
        ?? normalized.defaultDirection;

      const explicitlyMatched = candidates.some((key) =>
        normalized.themeOverrides[key] !== undefined
        || normalized.typographyOverrides[key] !== undefined
        || normalized.directionOverrides[key] !== undefined
        || themeDefinitions[key] !== undefined
        || typographyDefinitions[key] !== undefined
        || directionDefinitions[key] !== undefined
      );
      if (!explicitlyMatched && locale !== normalized.defaultLocale) warnUnknown(locale);

      const context: ThemeContext = { locale, direction, theme, typography };
      if (options.page !== undefined) context.page = options.page;
      return Object.freeze(context);
    },
  };

  return Object.freeze(engine);
}
