/** Validates and normalizes project-owned configuration into an immutable form. */

import { normalizeLocale } from "./normalize.ts";
import type { LocaleThemeConfig, LocaleThemeDefinition, TextDirection } from "./types.ts";

declare const console: { warn: (message: string) => void } | undefined;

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

function requireValueString(value: unknown, where: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`${where} must be a non-empty string`);
  }
  return value;
}

function requireString(config: Record<string, unknown>, key: string): string {
  return requireValueString(config[key], `LocaleThemeConfig.${key}`);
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

function isDev(): boolean {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.NODE_ENV !== "production";
}

/** Override keys may be locales or project-defined group identifiers. */
function lookupKey(key: string, knownGroups: Set<string>): string {
  const trimmed = key.trim();
  if (knownGroups.has(trimmed)) return trimmed;
  try {
    return normalizeLocale(key);
  } catch {
    if (isDev()) {
      console?.warn(`[locale-theme] Config key ${JSON.stringify(key)} is not a valid locale; treated as a literal key.`);
    }
    return trimmed;
  }
}

function normalizeKeyedMap<T>(
  raw: Record<string, T> | undefined,
  name: string,
  knownGroups: Set<string>,
  validateValue: (value: unknown, where: string) => T
): Record<string, T> {
  const result: Record<string, T> = {};
  if (raw === undefined) return result;
  if (!isPlainObject(raw)) throw new TypeError(`LocaleThemeConfig.${name} must be an object`);

  for (const [key, value] of Object.entries(raw)) {
    result[lookupKey(key, knownGroups)] = validateValue(value, `${name}.${key}`);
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
      definition.theme = requireValueString(value.theme, `locales.${key}.theme`);
    }
    if (value.typography !== undefined) {
      definition.typography = requireValueString(value.typography, `locales.${key}.typography`);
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
  const groups = normalizeGroups(config.localeGroups);
  const knownGroups = new Set(Object.keys(groups));

  const normalized: NormalizedConfig = {
    defaultLocale: normalizeLocale(requireString(raw, "defaultLocale")),
    defaultTheme: requireString(raw, "defaultTheme"),
    defaultTypography: requireString(raw, "defaultTypography"),
    defaultDirection: requireDirection(raw.defaultDirection, "defaultDirection"),
    locales: normalizeDefinitions(config.locales),
    localeGroups: groups,
    directionOverrides: normalizeKeyedMap(
      config.directionOverrides, "directionOverrides", knownGroups, requireDirection
    ),
    typographyOverrides: normalizeKeyedMap(
      config.typographyOverrides, "typographyOverrides", knownGroups, requireValueString
    ),
    themeOverrides: normalizeKeyedMap(
      config.themeOverrides, "themeOverrides", knownGroups, requireValueString
    ),
    aliases: normalizeKeyedMap(config.aliases, "aliases", knownGroups, requireValueString),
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
