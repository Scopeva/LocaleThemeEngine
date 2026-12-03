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

合并规则（`mergeConfig`，内部使用）：

- 对象递归合并
- 原始值覆盖
- 数组整体替换
- `undefined` 表示不覆盖
- `null` 是显式覆盖值（直接替换，不做特殊处理）
- 非法键必须拒绝或告警

禁止对嵌套 Theme 配置使用浅层对象赋值；禁止静默丢弃非法配置。

## 5. 未知语言

未知语言必须：保留真实 Locale、使用默认 Theme / Typography / 默认方向、必要时输出开发警告。Theme 回退绝不等于内容回退。详见 [CMS 集成](cms-integration.md)。
