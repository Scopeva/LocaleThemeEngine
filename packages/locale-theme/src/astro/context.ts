/** Lightweight accessor for the theme context stored on Astro.locals by middleware. */

import type { ThemeContext } from "../core/types.ts";

export interface ThemeLocals {
  theme?: unknown;
  [key: string]: unknown;
}

function isThemeContext(value: unknown): value is ThemeContext {
  if (value === null || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.locale === "string"
    && (candidate.direction === "ltr" || candidate.direction === "rtl")
    && typeof candidate.theme === "string"
    && typeof candidate.typography === "string";
}

export function getThemeContext(locals: ThemeLocals): ThemeContext {
  const theme = locals?.theme;
  if (!isThemeContext(theme)) {
    throw new Error(
      "[locale-theme] Missing or invalid theme context on Astro.locals. "
      + "Set it in middleware: context.locals.theme = engine.resolveTheme({ locale: context.locals.lang })."
    );
  }
  return Object.freeze({ ...theme }) as ThemeContext;
}
