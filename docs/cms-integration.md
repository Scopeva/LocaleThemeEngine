# CMS 集成

## 1. 核心原则：Core 不依赖 CMS

Core 不获取、不缓存、不保存 CMS 语言列表，也不请求任何 CMS API 或网络资源。语言数据一律由 Astro 项目的数据层提供。

更换 Strapi / Directus / Sanity 等 CMS 时，只改 Astro 项目的数据获取与标准化层，不改 Core。

## 2. 运行时动态语言

每个请求只传入当前语言：

```ts
const theme = engine.resolveTheme({ locale: context.locals.lang });
```

CMS 新增语言时的链路：

```text
CMS 新增 ja → 现有 Astro Middleware 识别 ja → Core 接收 ja
  → 自动匹配 CJK Group 或 Default → 输出主题上下文
```

无需重新构建。禁止用 Astro 静态 i18n 注册表替换现有动态路由（除非明确要求）。

## 3. 接入步骤（保留现有路由）

1. 检查现有 Middleware，理解 Locale 如何解析、URL 前缀如何处理。
2. 复用现有 Locale source，不新增第二套语言识别机制。
3. 在 Middleware 中解析主题并写入 request-local context：

```ts
const theme = engine.resolveTheme({ locale: context.locals.lang });
context.locals.theme = theme;
```

4. 不重复请求 CMS、不改变路由行为、不根据 User-Agent 判断设备。

## 4. 未知语言处理

未知语言必须：

- 不阻止页面访问
- 不改变 CMS 查询语言
- 使用默认 Theme / Typography
- 保留真实 Locale（**不得**静默替换为默认语言）
- 使用默认方向，必要时输出开发警告
- 允许项目配置未知语言方向规则

## 5. 回归验证

必须验证「新增 CMS 语言无需重新构建」：在应用构建后模拟一个新语言，确认路由接受、Core 解析成功、默认或分组主题生效、原 Locale 保持不变。详见[测试](testing.md)。
