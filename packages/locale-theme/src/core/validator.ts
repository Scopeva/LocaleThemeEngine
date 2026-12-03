/** Validates and normalizes project-owned configuration into an immutable form. */

import { normalizeLocale } from "./normalize.ts";
import type { LocaleThemeConfig, LocaleThemeDefinition, TextDirection } from "./types.ts";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export interface NormalizedConfig {
  defaultLocale: string;
  defaultTheme: string;
  defaultTypography: string;
  defaultDirection: TextDirection;
  locales: Record<string, LocaleThemeDefinition>;
  localeGroups: Record<string, string[]>;
  directionOverrides: Record<string, TextDirection>;
  typographyOverrides: Record<string, string>;
  themeOverrides: Record<string, string>;
  aliases: Record<string, string>;
}

function requireString(config: Record<string, unknown>, key: string): string {
  const value = config[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`LocaleThemeConfig.${key} must be a non-empty string`);
  }
  return value;
}

function requireDirection(value: unknown, where: string): TextDirection {
  if (value !== "ltr" && value !== "rtl") {
    throw new TypeError(`${where} must be "ltr" or "rtl"`);
  }
  return value;
}

function freeze<T>(value: T): T {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) {
      freeze(child);
    }
  }
  return value;
}

/** Override keys may be locales or project-defined group identifiers. */
function lookupKey(key: string): string {
  try {
    return normalizeLocale(key);
  } catch {
    return key.trim();
  }
}

function normalizeStringMap(
  raw: Record<string, string> | undefined,
  name: string
): Record<string, string> {
  const result: Record<string, string> = {};
  if (raw === undefined) return result;
  if (!isPlainObject(raw)) throw new TypeError(`LocaleThemeConfig.${name} must be an object`);

  for (const [key, value] of Object.entries(raw)) {
    if (typeof value !== "string") throw new TypeError(`${name}.${key} must be a string`);
    result[lookupKey(key)] = value;
  }
  return result;
}

function normalizeDirectionMap(
  raw: Record<string, TextDirection> | undefined,
  name: string
): Record<string, TextDirection> {
  const result: Record<string, TextDirection> = {};
  if (raw === undefined) return result;
  if (!isPlainObject(raw)) throw new TypeError(`LocaleThemeConfig.${name} must be an object`);

  for (const [key, value] of Object.entries(raw)) {
    result[lookupKey(key)] = requireDirection(value, `${name}.${key}`);
  }
  return result;
}

function normalizeDefinitions(
  raw: Record<string, LocaleThemeDefinition> | undefined
): Record<string, LocaleThemeDefinition> {
  const result: Record<string, LocaleThemeDefinition> = {};
  if (raw === undefined) return result;
  if (!isPlainObject(raw)) {
    throw new TypeError("LocaleThemeConfig.locales must be an object");
  }

  for (const [key, value] of Object.entries(raw)) {
    if (!isPlainObject(value)) {
      throw new TypeError(`locales.${key} must be an object`);
    }
    const definition: LocaleThemeDefinition = {};
    if (value.theme !== undefined) {
      if (typeof value.theme !== "string") throw new TypeError(`locales.${key}.theme must be a string`);
      definition.theme = value.theme;
    }
    if (value.typography !== undefined) {
      if (typeof value.typography !== "string") {
        throw new TypeError(`locales.${key}.typography must be a string`);
      }
      definition.typography = value.typography;
    }
    if (value.direction !== undefined) {
      definition.direction = requireDirection(value.direction, `locales.${key}.direction`);
    }
    result[normalizeLocale(key)] = definition;
  }
  return result;
}

function normalizeGroups(raw: Record<string, string[]> | undefined): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  if (raw === undefined) return result;
  if (!isPlainObject(raw)) {
    throw new TypeError("LocaleThemeConfig.localeGroups must be an object");
  }

  for (const [key, value] of Object.entries(raw)) {
    if (!Array.isArray(value)) {
      throw new TypeError(`localeGroups.${key} must be an array`);
    }
    // Group keys are project-defined identifiers (e.g. "cjk"), not locales.
    result[key] = value.map((member) => {
      if (typeof member !== "string") throw new TypeError(`localeGroups.${key} members must be strings`);
      return normalizeLocale(member);
    });
  }
  return result;
}

export function validateAndNormalizeConfig(config: LocaleThemeConfig): NormalizedConfig {
  if (!isPlainObject(config)) {
    throw new TypeError("LocaleThemeConfig must be an object");
  }
  const raw = config as unknown as Record<string, unknown>;

  const normalized: NormalizedConfig = {
    defaultLocale: normalizeLocale(requireString(raw, "defaultLocale")),
    defaultTheme: requireString(raw, "defaultTheme"),
    defaultTypography: requireString(raw, "defaultTypography"),
    defaultDirection: requireDirection(raw.defaultDirection, "defaultDirection"),
    locales: normalizeDefinitions(config.locales),
    localeGroups: normalizeGroups(config.localeGroups),
    directionOverrides: normalizeDirectionMap(config.directionOverrides, "directionOverrides"),
    typographyOverrides: normalizeStringMap(config.typographyOverrides, "typographyOverrides"),
    themeOverrides: normalizeStringMap(config.themeOverrides, "themeOverrides"),
    aliases: normalizeStringMap(config.aliases, "aliases"),
  };

  return freeze(normalized);
}

/** Flatten per-locale definitions into one string map per resolved property. */
export function definitionMap(
  config: NormalizedConfig,
  property: "direction"
): Record<string, TextDirection>;
export function definitionMap(
  config: NormalizedConfig,
  property: "theme" | "typography"
): Record<string, string>;
export function definitionMap(
  config: NormalizedConfig,
  property: keyof LocaleThemeDefinition
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [locale, definition] of Object.entries(config.locales)) {
    const value = definition[property];
    if (value !== undefined) result[locale] = value;
  }
  return freeze(result);
}
