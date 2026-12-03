/** Builds the ordered lookup keys used by every independent property resolver. */

import { normalizeLocale } from "./normalize.ts";
import type { NormalizedConfig } from "./validator.ts";

// Canonical Chinese region -> script hints, so `zh-TW` can match `zh-Hant`.
// This is BCP 47 data, not visual theme data.
const REGION_SCRIPT_HINTS: Record<string, string> = {
  "zh-TW": "zh-Hant",
  "zh-HK": "zh-Hant",
  "zh-MO": "zh-Hant",
  "zh-CN": "zh-Hans",
  "zh-SG": "zh-Hans",
};

function memberMatches(
  member: string,
  locale: string,
  language: string,
  aliases: Record<string, string>
): boolean {
  try {
    const normalized = normalizeLocale(member, aliases);
    return normalized === locale || normalized === language || locale.startsWith(`${normalized}-`);
  } catch {
    return false;
  }
}

/**
 * Priority: full locale, script/region hint, locale groups, language,
 * then the same chain for the optional fallback locale.
 */
export function getCandidateKeys(
  locale: string,
  config: NormalizedConfig,
  fallbackLocale?: string
): string[] {
  const seen = new Set<string>();
  const keys: string[] = [];
  const push = (key: string | undefined): void => {
    if (key && !seen.has(key)) {
      seen.add(key);
      keys.push(key);
    }
  };

  const expand = (raw: string): void => {
    let normalized: string;
    try {
      normalized = normalizeLocale(raw, config.aliases);
    } catch {
      return; // invalid runtime fallback locale is ignored
    }
    const language = normalized.split("-")[0];

    push(normalized);
    push(REGION_SCRIPT_HINTS[normalized]);
    for (const [group, members] of Object.entries(config.localeGroups)) {
      if (members.some((member) => memberMatches(member, normalized, language, config.aliases))) {
        push(group);
      }
    }
    push(language);
  };

  expand(locale);
  if (fallbackLocale) expand(fallbackLocale);
  return keys;
}
