import assert from "node:assert/strict";
import test from "node:test";
import { normalizeLocale } from "../src/core/normalize.ts";

test("canonicalizes casing, whitespace and separators", () => {
  assert.equal(normalizeLocale("  zh_cn "), "zh-CN");
  assert.equal(normalizeLocale("EN-us"), "en-US");
  assert.equal(normalizeLocale("sr-latn"), "sr-Latn");
  assert.equal(normalizeLocale("zh-Hant-TW"), "zh-Hant-TW");
  assert.equal(normalizeLocale("ar-SA"), "ar-SA");
  assert.equal(normalizeLocale("ar"), "ar");
  assert.equal(normalizeLocale("en-x-twain"), "en-x-twain");
});

test("preserves script and region instead of truncating", () => {
  assert.notEqual(normalizeLocale("sr-Latn"), normalizeLocale("sr-Cyrl"));
  assert.notEqual(normalizeLocale("zh-CN"), normalizeLocale("zh-TW"));
});

test("rejects invalid locales", () => {
  assert.throws(() => normalizeLocale(""), RangeError);
  assert.throws(() => normalizeLocale("not a locale!"), RangeError);
  assert.throws(() => normalizeLocale("e"), RangeError);
  assert.throws(() => normalizeLocale(42 as unknown as string), TypeError);
});

test("follows aliases and alias chains", () => {
  assert.equal(normalizeLocale("IW", { iw: "he" }), "he");
  assert.equal(normalizeLocale("aa", { aa: "bb", bb: "cc" }), "cc");
});
