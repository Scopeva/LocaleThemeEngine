# Locale Theme Engine v1.0 — 完整实施方案

独立主题上下文引擎 · npm 包 `@scopeva/locale-theme` · v1.0

- **技术栈**：TypeScript、Astro SSR、CSS
- **架构模式**：Runtime Locale Resolution + Configuration-driven Theme Mapping
- **目标**：多项目复用、CMS 无关、CSS 框架无关

---

## 1. 项目定位

### 1.1 产品定义

Locale Theme Engine 是一个独立的多语言主题上下文解析引擎。它接收 Astro 项目提供的当前语言和项目主题配置，解析出：

- 当前 Locale
- 阅读方向 LTR / RTL
- Theme Key
- Typography Key
- 页面上下文
- 主题回退结果

最终将解析结果提供给 Astro Layout，由网站自己的 CSS、Tailwind 或其他 CSS 框架完成实际视觉适配。

### 1.2 核心目标

- 支持运行时动态 Locale。新增 CMS 语言不要求重新构建。
- 新增语言默认继承已有主题。
- 支持多个语言共享同一主题。
- 支持语言、文字系统和方向独立映射。
- 支持默认配置和按需覆盖。
- 支持 Astro SSR。
- 支持 Tailwind v3、v4 和原生 CSS。
- 支持未来更换 CMS。
- 可通过单个 npm 包接入其他 Astro 项目。

### 1.3 非目标

Core 不负责：

- CMS 数据获取
- CMS 数据缓存
- 语言路由
- 翻译内容
- CSS / SCSS
- 字体文件
- 品牌颜色
- Tailwind 内部实现
- 设备识别
- 响应式 CSS
- UI 组件
- 页面业务逻辑

---

## 2. 核心架构原则

### 2.1 数据与视觉分离

整个系统划分为三个部分：

**数据层由 Astro 项目负责：**

- 从 CMS 获取当前语言或当前请求语言
- 识别当前 URL 语言
- 获取语言名称和其他业务信息
- 处理 CMS 数据缓存
- 处理语言数据异常

**引擎层由 Locale Theme Engine 负责：**

- Locale 标准化
- Theme Mapping
- Typography Mapping
- Direction Resolution
- 默认继承
- 配置覆盖
- 主题上下文生成
- 配置验证

**视觉层由网站自己负责：**

- CSS / SCSS
- Tailwind
- 字体
- 颜色
- 布局
- Mobile / Tablet / Desktop
- 页面样式
- 组件样式

### 2.2 运行时动态语言必须保留

现有 Astro 项目的动态多语言机制必须保留。**不使用** Astro 构建期固定语言列表作为唯一语言来源。CMS 新增语言后：

```text
CMS 新增语言
  ↓
现有 Astro 语言识别逻辑识别新语言
  ↓
Astro Middleware 得到当前 Locale
  ↓
Theme Engine 接收 Locale
  ↓
Theme Engine 自动解析主题
  ↓
Layout 输出对应 HTML 属性
  ↓
网站现有 CSS 使用默认主题或对应语言主题
```

整个过程不需要重新构建。

### 2.3 不维护全局可变 Locale 状态

禁止：

- 模块级 `currentLocale`
- 模块级 `currentTheme`
- 请求之间共享可变 Theme Context
- 根据上一个请求修改当前主题

每次请求都通过输入参数独立解析，返回不可变结果。

---

## 3. 仓库与包结构

采用单一 npm 包，不拆分 Core、Astro Adapter、Preset、Tailwind Adapter。仓库结构：

```text
locale-theme-engine/
│
├── packages/
│   └── locale-theme/
│       ├── src/
│       │   ├── core/
│       │   │   ├── types.ts
│       │   │   ├── normalize.ts
│       │   │   ├── locale-matcher.ts
│       │   │   ├── resolver.ts
│       │   │   ├── merge.ts
│       │   │   └── validator.ts
│       │   │
│       │   ├── astro/
│       │   │   ├── context.ts
│       │   │   └── index.ts
│       │   │
│       │   └── index.ts
│       │
│       ├── tests/
│       ├── package.json
│       └── tsconfig.json
│
├── skills/
│   └── locale-theme-engine/
│       └── SKILL.md
│
├── docs/
│   ├── architecture.md
│   ├── configuration.md
│   ├── cms-integration.md
│   ├── tailwind-integration.md
│   ├── rtl-support.md
│   ├── migration.md
│   └── testing.md
│
├── examples/
│   ├── astro-basic/
│   ├── astro-tailwind-v3/
│   ├── astro-tailwind-v4/
│   └── astro-dynamic-locale/
│
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

使用 pnpm Workspace 管理仓库。**v1.0 不需要 Turborepo、Nx 或复杂构建系统。**

---

## 4. 核心数据契约

### 4.1 Locale 输入

Core 不读取 CMS 数据。Astro 项目只需要传入当前 Locale：

```ts
export interface LocaleInput {
  locale: string;
  fallbackLocale?: string;
}
```

如果需要批量验证语言映射，可以另外提供可选的 Locale 列表，但它不是运行时解析的必要条件。

### 4.2 Theme 配置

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

Theme 配置由每个 Astro 项目自己提供。**Core 不内置 Arabic、CJK、Latin 等视觉主题。**

### 4.3 Theme Context 输出

```ts
export interface ThemeContext {
  locale: string;
  direction: TextDirection;
  theme: string;
  typography: string;
  page?: string;
}
```

示例：

```json
{
  "locale": "ar",
  "direction": "rtl",
  "theme": "theme-arabic",
  "typography": "type-arabic",
  "page": "product-detail"
}
```

Context 只携带主题标识，不携带 CSS 内容或字体路径。

---

## 5. Locale 识别和标准化

### 5.1 标准

使用 BCP 47 Locale 标识。示例：

```text
en
en-US
de
zh-CN
zh-TW
ar
ar-SA
sr-Latn
sr-Cyrl
```

### 5.2 标准化规则

提供 `normalizeLocale(locale: string): string`，负责：

- 去除无效空格
- 统一语言标识格式
- 规范语言代码大小写
- 保留 Region
- 保留 Script
- 支持 Alias
- 拒绝非法 Locale

**不要简单地将所有 Locale 截断为前两位。**

### 5.3 匹配优先级

主题解析按照：

1. 完整 Locale 显式配置
2. Script / Region 特定映射
3. 项目 Locale Group
4. 语言级别默认映射
5. Default Theme

例如：

```text
zh-TW
  ↓
完整配置 zh-TW
  ↓ 不存在
zh-Hant
  ↓ 不存在
CJK Group
  ↓
theme-cjk
```

如果没有匹配项，使用 Default Theme。

---

## 6. Theme Resolver

公开接口：

- `createLocaleTheme(config)`
- `resolveTheme(options)`

示例：

```ts
const engine = createLocaleTheme({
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
});

const theme = engine.resolveTheme({
  locale: "ar",
  page: "product-detail",
});
```

预期输出：

```json
{
  "locale": "ar",
  "direction": "rtl",
  "theme": "theme-arabic",
  "typography": "type-arabic",
  "page": "product-detail"
}
```

### 6.1 主题解析优先级

**Theme：**

1. 完整 Locale Theme Override
2. Locale Group Theme
3. Default Theme

**Typography：**

1. 完整 Locale Typography Override
2. Locale Group Typography
3. Theme 对应 Typography
4. Default Typography

**Direction：**

1. 完整 Locale Direction Override
2. 明确的 Script / Locale 方向规则
3. 项目默认方向

> Theme、Typography、Direction **独立解析**，不允许一个属性缺失导致其他属性全部回退。

### 6.2 页面上下文

页面标识通过调用参数传入：

```ts
engine.resolveTheme({
  locale: "ar",
  page: "product-detail",
});
```

Core 不管理页面 CSS，也不需要维护网站页面注册表。Page 只是输出上下文标识。

---

## 7. 动态 Locale 支持

### 7.1 不依赖 CMS Locale Registry

当前项目已经支持 CMS 动态语言，因此 Core 不需要获取或保存 CMS 语言列表。每个请求只需要传入当前语言代码：

```ts
engine.resolveTheme({
  locale: context.locals.lang,
});
```

即使 CMS 新增语言：

```text
CMS 新增 ja
  ↓
现有 Astro Middleware 识别 ja
  ↓
Core 接收 ja
  ↓
自动匹配 CJK Group 或 Default
  ↓
输出主题上下文
```

无需重新构建。

### 7.2 未知语言处理

未知语言：

- 不阻止页面访问
- 不改变 CMS 查询语言
- 自动使用默认主题
- 保留真实 Locale
- 使用默认方向并记录开发警告
- 允许项目配置未知语言方向规则

### 7.3 CMS 更换

Strapi、Directus 或其他 CMS 都由 Astro 项目自己的数据层负责。Core 不依赖 CMS API。更换 CMS 不需要修改 Core。

---

## 8. Astro 集成

提供两个入口：

```ts
import { createLocaleTheme } from "@scopeva/locale-theme";
import { getThemeContext } from "@scopeva/locale-theme/astro";
```

### 8.1 Middleware

沿用项目已有的动态语言识别逻辑：

```ts
const theme = engine.resolveTheme({
  locale: context.locals.lang,
});

context.locals.theme = theme;
```

- 不重复请求 CMS
- 不改变原有语言路由
- 不根据 User-Agent 判断设备

### 8.2 Layout

```astro
---
const theme = Astro.locals.theme;
---

<html
  lang={theme.locale}
  dir={theme.direction}
  data-locale={theme.locale}
  data-theme={theme.theme}
  data-typography={theme.typography}
  data-page-theme={theme.page}
>
  <body>
    <slot />
  </body>
</html>
```

如果页面需要 Page Key，由页面或 Layout 显式传入。

### 8.3 Astro Adapter

只提供轻量辅助能力：

- 不强制使用完整 Astro Integration
- 不自动重写路由
- 不自动修改用户 CSS
- 不在运行时访问 CMS

---

## 9. CSS 与 Tailwind 兼容

### 9.1 CSS 归属

CSS、SCSS、字体、颜色和布局完全由项目管理。Core 只输出 HTML 属性和 Theme Context。

### 9.2 Tailwind v4

项目可以将 Tailwind Theme Tokens 映射到自己的 CSS Variables：

```css
@import "tailwindcss";

@theme {
  --font-site: var(--site-font);
  --text-site-title: var(--site-title-size);
}
```

主题覆盖：

```css
:root {
  --site-font: Arial, sans-serif;
  --site-title-size: 32px;
}

[data-theme="theme-arabic"] {
  --site-font: "Project Arabic", sans-serif;
  --site-title-size: 30px;
}

@media (max-width: 767px) {
  [data-theme="theme-arabic"] {
    --site-title-size: 24px;
  }
}
```

HTML：

```html
<h1 class="font-site text-site-title">...</h1>
```

### 9.3 Tailwind v3

通过项目自己的 `theme.extend` 和自定义 Utilities 实现映射。Core 不需要知道 Tailwind 版本。

### 9.4 纯 CSS

直接使用：

```css
[data-theme="theme-arabic"] {
  --font-title: 30px;
}
```

### 9.5 设备适配

设备由项目 CSS 负责：

- Mobile：0–767px
- Tablet：768–1199px
- Desktop：1200px 及以上

Core 不实现 Device Resolver。使用 CSS Logical Properties 和 Container Queries。

---

## 10. 项目目录

独立仓库：

```text
locale-theme-engine/
├── packages/
│   └── locale-theme/
├── skills/
│   └── locale-theme-engine/
│       └── SKILL.md
├── docs/
├── examples/
├── package.json
└── pnpm-workspace.yaml
```

每个 Astro 项目：

```text
src/
├── theme/
│   └── config.ts
├── assets/
│   ├── css/
│   └── fonts/
├── layouts/
└── components/
```

项目可以根据需要增加 `locale-map.ts`，但**不需要生成 CMS Locale Registry 文件**。

---

## 11. 测试要求

必须覆盖：

**Core**

- Locale 标准化
- BCP 47
- Alias
- Theme Mapping
- Typography Mapping
- Direction Mapping
- Default Fallback
- 未知 Locale
- 非法配置
- 并发调用隔离

**Astro**

- 当前 Locale 正确传入
- SSR 输出正确 HTML 属性
- Middleware 与 Layout 数据一致
- 不产生 Hydration 不一致
- 不影响现有动态语言路由

**浏览器**

- English LTR
- Arabic RTL
- Chinese CJK
- 未知语言 Default Theme
- Mobile
- Tablet
- Desktop
- Tailwind v3
- Tailwind v4
- 原生 CSS

**回归测试**

- 验证新增语言不需要重新构建
- 验证不同请求的 Theme Context 不会相互污染

---

## 12. 实施阶段

**Phase 1：Core**

- 定义接口
- 实现 Locale Normalizer
- 实现 Locale Matcher
- 实现 Theme Resolver
- 实现方向解析
- 实现默认回退
- 实现 Validator
- 完成单元测试

**Phase 2：Astro 接入**

- 读取现有 Middleware Locale
- 接入 Theme Resolver
- 写入 `Astro.locals`
- Layout 输出 HTML 属性
- 验证 SSR 和动态语言路由

**Phase 3：真实项目验证**

使用 JossBridge：

- 保留现有 Strapi i18n
- 保留现有语言路由
- 保留现有 CSS
- 接入主题映射
- 验证 Arabic RTL
- 验证未知语言回退
- 验证新增 CMS 语言无需重新构建

**Phase 4：跨项目验证**

创建三个示例：

- Astro + 原生 CSS
- Astro + Tailwind v3
- Astro + Tailwind v4

确保一个 Core 包可以正常适配三种项目。

**Phase 5：发布**

- npm 包构建
- 类型声明
- ESM 导出
- 包导出路径
- README
- 使用文档
- CI
- Semantic Versioning
- npm 发布

---

## 13. v1.0 验收标准

- Core 不包含 CSS、字体或具体视觉资源
- Core 不访问 CMS
- Core 不固定 CMS 语言列表
- 新增语言无需重新构建即可解析主题
- 未配置主题自动继承默认主题
- 多种语言可以共用一个主题
- Theme、Typography、Direction 独立解析
- 支持 RTL / LTR
- 支持 Astro SSR
- 支持 Tailwind v3/v4 和纯 CSS
- 设备响应式由 CSS 处理
- 多请求之间没有共享可变主题状态
- 不改变现有 CMS 动态路由
- 更换 CMS 不修改 Core
- 不要求网站重写原有 CSS

---

## 14. 最终架构原则

- 一个独立 npm 包
- 一个纯 TypeScript Core
- 一个轻量 Astro Adapter
- 一个稳定的公开 API
- 一个动态 Locale 输入
- 一个项目级 Theme Mapping
- 一个默认继承机制
- 零 CMS 依赖
- 零 CSS 依赖
- 零字体资源
- 零 Tailwind 依赖
- 零设备识别逻辑

> **最终产品定位**：Locale Theme Engine 是一个轻量的、多语言主题上下文解析引擎。它不提供视觉主题，而是将动态语言信息转换为统一、稳定、可供网站现有 CSS 系统使用的主题上下文。任何符合接口约定的 Astro 项目，都可以通过安装该包复用这套能力。
