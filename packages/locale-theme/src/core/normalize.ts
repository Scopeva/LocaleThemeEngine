/**
 * BCP 47 normalization. Language stays lowercase, script is title-cased,
 * region is uppercased. Region and script are never dropped.
 */

// language, optional script, optional region, optional variants, optional extensions
const LOCALE_RE =
  /^[a-z]{2,3}(?:-[a-z]{4})?(?:-[a-z]{2}|-[0-9]{3})?(?:-(?:[a-z0-9]{5,8}|[0-9][a-z0-9]{3}))*(?:-[a-wy-z](?:-[a-z0-9]{2,8})+)*$/;

function canonicalize(raw: string): string {
  if (typeof raw !== "string") {
    throw new TypeError("Locale must be a string");
  }

  const cleaned = raw
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

  if (!cleaned || !LOCALE_RE.test(cleaned)) {
    throw new RangeError(`Invalid BCP 47 locale: ${JSON.stringify(raw)}`);
  }

  const parts = cleaned.split("-");
  const result: string[] = [parts[0]];
  let i = 1;

  if (i < parts.length && /^[a-z]{4}$/.test(parts[i])) {
    result.push(parts[i][0].toUpperCase() + parts[i].slice(1));
    i++;
  }
  if (i < parts.length && /^[a-z]{2}$|^[0-9]{3}$/.test(parts[i])) {
    result.push(parts[i].toUpperCase());
    i++;
  }
  for (; i < parts.length; i++) {
    result.push(parts[i]);
  }

  return result.join("-");
}

function lookupAlias(locale: string, aliases: Record<string, string>): string | undefined {
  for (const [key, value] of Object.entries(aliases)) {
    if (typeof value !== "string") continue;
    try {
      if (canonicalize(key) === locale) return value;
    } catch {
      // invalid alias keys are rejected by the validator; ignore here
    }
  }
  return undefined;
}

/** Normalize a locale, then follow aliases (chained aliases supported). */
export function normalizeLocale(locale: string, aliases: Record<string, string> = {}): string {
  let current = canonicalize(locale);
  const seen = new Set<string>();

  while (!seen.has(current)) {
    seen.add(current);
    const target = lookupAlias(current, aliases);
    if (target === undefined) break;
    current = canonicalize(target);
  }

  return current;
}
