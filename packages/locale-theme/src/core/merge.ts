/** Recursive config merge. Arrays replace; `null` is an explicit override value. */

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function mergeConfig<T extends Record<string, unknown>>(
  base: T,
  override: Record<string, unknown>
): T {
  const result: Record<string, unknown> = { ...base };

  for (const [key, value] of Object.entries(override)) {
    if (value === undefined) continue; // undefined means "no override"
    const current = result[key];
    result[key] = isPlainObject(current) && isPlainObject(value)
      ? mergeConfig(current, value)
      : value;
  }

  return result as T;
}
