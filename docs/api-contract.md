# API 契约

> v1.0 公开 API。这是稳定契约；任何变更都要更新本文档并补兼容性测试。

## 1. 入口

```ts
import { createLocaleTheme, normalizeLocale } from "@scopeva/locale-theme";
import { getThemeContext } from "@scopeva/locale-theme/astro";
```

`normalizeLocale(locale, aliases?)` is public and idempotent: it canonicalizes casing and `_`/space separators, preserves script and region, follows alias chains, and throws `RangeError` on invalid BCP 47 input.

## 2. 输入：LocaleInput

Core 不读取 CMS 数据，只接收当前 Locale：

```ts
export interface LocaleInput {
  locale: string;
  fallbackLocale?: string;
}
```

可选的 Locale 列表仅用于批量校验，不是运行时解析的必要条件。

`fallbackLocale` 仅提供额外的映射来源；输出 `locale` 始终是原始输入的规范化结果，不会被替换。

## 3. 配置：LocaleThemeConfig

```ts
export type TextDirection = "ltr" | "rtl";

export interface LocaleThemeDefinition {
  theme?: string;
  typography?: string;
  direction?: TextDirection;
}

export interface LocaleThemeConfig {
  defaultLocale: string;
  defaultTheme: string;
  defaultTypography: string;
  defaultDirection: TextDirection;

  locales?: Record<string, LocaleThemeDefinition>;
  localeGroups?: Record<string, string[]>;
  directionOverrides?: Record<string, TextDirection>;
  typographyOverrides?: Record<string, string>;
  themeOverrides?: Record<string, string>;
  aliases?: Record<string, string>;
}
```

配置由每个 Astro 项目提供；Core 不内置 Arabic / CJK / Latin 等视觉主题。

## 4. 输出：ThemeContext

```ts
export interface ThemeContext {
  locale: string;
  direction: TextDirection;
  theme: string;
  typography: string;
  page?: string;
}
```

```json
{
  "locale": "ar",
  "direction": "rtl",
  "theme": "theme-arabic",
  "typography": "type-arabic",
  "page": "product-detail"
}
```

Context 只携带标识，不携带 CSS 内容或字体路径。

## 5. Resolver

```ts
const engine = createLocaleTheme(config);
const theme = engine.resolveTheme({ locale: "ar", page: "product-detail" });
```

`resolveTheme` 必须是纯函数式：仅依赖配置与入参，返回冻结的不可变结果，不读写模块级可变状态。未配置 `page` 时输出中不含 `page` 字段。

Astro 适配层只提供一个轻量访问器，Middleware 负责写入，Layout 负责读取：

```ts
getThemeContext(locals: { theme?: unknown; [key: string]: unknown }): ThemeContext
```

`theme` 缺失或结构不合法时抛出带修复提示的错误。该适配层不导入 `astro`，也不访问 CMS。

## 6. 解析优先级

**总体匹配顺序**

1. 完整 Locale 显式配置
2. Alias
3. Script / Region 特定映射
4. 项目 Locale Group
5. 语言级别默认映射
6. Default Theme 回退

**Theme**：完整 Locale Override → Locale Group Theme → Default Theme

**Typography**：完整 Locale Override → Locale Group Typography → Theme 对应 Typography → Default Typography

**Direction**：完整 Locale Override → Script / Locale 方向规则 → 项目默认方向

> 三者独立解析。一个属性缺失不得导致其他属性整体回退。

## 7. 页面上下文

`page` 只是输出标识，Core 不管理页面 CSS，也不维护页面注册表。示例：`product-detail`、`product-list`、`home`。

## 8. 命名约定

- Locale：BCP 47（`ar`、`ar-SA`、`zh-CN`）
- Theme：`theme-{name}`
- Typography：`type-{name}`
- Page：小写 kebab-case

内部标识不得使用 CMS 的可变显示名。

## 9. 实现约定

- `localeGroups` 的键是项目自定义组名（`cjk`、`arabic`），不是 Locale，不会被当作 BCP 47 校验；组成员会规范化。
- `themeOverrides` / `typographyOverrides` / `directionOverrides` / `aliases` 的键可以是 Locale 或组名。
- 中文区域脚本提示：`zh-TW|HK|MO → zh-Hant`，`zh-CN|SG → zh-Hans`，使 `zh-TW` 可以命中 `zh-Hant` 的显式映射。
- Typography 回退顺序：显式映射 → `theme-{name}` 推导出的 `type-{name}`（仅当 theme 不是默认主题）→ `defaultTypography`。
- 未知语言使用默认 Theme / Typography / 方向，保留原 Locale；非生产环境输出一条 `console.warn`。
