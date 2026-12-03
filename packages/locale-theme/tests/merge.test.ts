import assert from "node:assert/strict";
import test from "node:test";
import { mergeConfig } from "../src/core/merge.ts";

test("merges nested objects and skips undefined", () => {
  assert.deepEqual(
    mergeConfig({ a: { b: 1, c: 2 }, d: 3 }, { a: { c: 9 }, d: undefined }),
    { a: { b: 1, c: 9 }, d: 3 }
  );
});

test("arrays replace instead of concatenating", () => {
  assert.deepEqual(
    mergeConfig({ locales: ["en", "de"] }, { locales: ["fr"] }),
    { locales: ["fr"] }
  );
});

test("null is an explicit override value", () => {
  assert.deepEqual(mergeConfig({ theme: "a" }, { theme: null }), { theme: null });
});
