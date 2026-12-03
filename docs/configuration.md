# 配置

> 配置由 Astro 项目拥有，Core 只提供默认回退机制。完整字段定义见 [API 契约](api-contract.md)。

## 1. 项目级配置示例

放在 `src/theme/config.ts`：

```ts
export default {
  defaultLocale: "en",
  defaultTheme: "theme-default",
  defaultTypography: "type-default",
  defaultDirection: "ltr",

  localeGroups: {
    latin: ["en", "de", "fr", "es"],
    arabic: ["ar", "fa", "ur"],
    cjk: ["zh", "ja", "ko"],
  },

  directionOverrides: {
    ar: "rtl",
    fa: "rtl",
    ur: "rtl",
  },

  themeOverrides: {
    ar: "theme-arabic",
  },

  typographyOverrides: {
    ar: "type-arabic",
  },
};
```

只定义实际例外；不要为每个语言生成一套完整主题。

## 2. Locale 标准化

`normalizeLocale(locale: string): string` 负责：

- 去除无效空格
- 统一语言标识格式
- 规范语言代码大小写
- 保留 Region 与 Script
- 支持 Alias
- 拒绝非法 Locale

**禁止**把所有 Locale 简单截断为前两位。`sr-Latn` 与 `sr-Cyrl`、`zh-CN` 与 `zh-TW` 必须保持可区分。

匹配示例：`zh-TW → 完整配置 zh-TW → zh-Hant → CJK Group → theme-cjk`，无匹配则用默认主题。

## 3. Alias

`aliases` 用于把旧标识或 CMS 变体映射到规范 Locale，例如 `aliases: { "iw": "he" }`。Alias 在标准化之后、分组匹配之前应用。

## 4. 配置合并规则

**v1.0 不提供配置合并 API。** 项目配置在 `createLocaleTheme(config)` 时一次性给出，Core 只做校验与规范化；按需覆盖通过 `themeOverrides` / `typographyOverrides` / `directionOverrides` / `locales` 表达，不需要合并函数。若未来加入合并语义，规则须为：对象递归合并、原始值覆盖、数组整体替换、`undefined` 不覆盖、`null` 为显式覆盖，且禁止静默丢弃非法配置。

## 5. 未知语言

未知语言必须：保留真实 Locale、使用默认 Theme / Typography / 默认方向、必要时输出开发警告。Theme 回退绝不等于内容回退。详见 [CMS 集成](cms-integration.md)。
