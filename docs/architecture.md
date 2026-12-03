# 架构

> 本文是架构总览。完整背景见[实施方案](implementation-plan.md)，公开接口见 [API 契约](api-contract.md)。

## 1. 三层职责

系统严格划分为三层，边界不可跨越。

| 层 | 归属 | 职责 |
| --- | --- | --- |
| 数据层 | Astro 项目 | 从 CMS 获取当前语言、识别 URL 语言、获取业务信息、处理 CMS 缓存与异常 |
| 引擎层 | `@scopeva/locale-theme` | Locale 标准化、Theme / Typography / Direction 映射、默认继承、配置覆盖、上下文生成、配置验证 |
| 视觉层 | 网站自己 | CSS / SCSS、Tailwind、字体、颜色、布局、响应式、页面与组件样式 |

**数据与视觉分离**是核心不变量：引擎只输出主题标识，不输出任何视觉资源。

## 2. 运行时动态语言

必须保留现有 Astro 项目的动态多语言机制，不使用构建期固定语言列表作为唯一语言来源。

```text
CMS 新语言 → 现有路由识别 → Middleware 得到 Locale → Engine 解析 → Layout 输出属性 → 现有 CSS 适配
```

整条链路不需要重新构建。详见 [CMS 集成](cms-integration.md)。

## 3. 无全局可变状态

禁止模块级 `currentLocale` / `currentTheme`、请求间共享可变 Context、根据上一个请求修改当前主题。每次请求通过参数独立解析，返回不可变结果。这是 SSR 请求隔离的硬性要求。

## 4. 单一 npm 包

v1.0 不拆分 Core / Astro Adapter / Preset / Tailwind Adapter。一个包内：

```text
packages/locale-theme/src/
├── core/       # 纯 TypeScript，零依赖
│   ├── types.ts
│   ├── normalize.ts
│   ├── locale-matcher.ts
│   ├── resolver.ts
│   ├── merge.ts
│   └── validator.ts
├── astro/      # 轻量辅助，不强制 Astro Integration
│   ├── context.ts
│   └── index.ts
└── index.ts
```

仓库用 pnpm Workspace 管理；v1.0 不需要 Turborepo / Nx。

## 5. 最终架构原则

- 一个独立 npm 包、一个纯 TypeScript Core、一个轻量 Astro Adapter
- 一个稳定公开 API、一个动态 Locale 输入、一个项目级 Theme Mapping、一个默认继承机制
- 零 CMS 依赖、零 CSS 依赖、零字体资源、零 Tailwind 依赖、零设备识别逻辑

## 6. 不变量速查

修改任何代码前，确认未违反以下不变量（与 Agent Skill 一致）：

- Core 不访问 CMS、不请求网络
- Core 不含 CSS / 字体 / 品牌色 / 具体视觉主题
- Core 不依赖任何 CSS 框架
- 运行时支持任意合法 Locale，不固定语言列表
- 不改动现有动态路由
- 服务端不做设备识别
- Theme / Typography / Direction 独立解析
- 未知语言走默认回退但保留真实 Locale

完整约束见 [`SKILL.md`](../skills/locale-theme-engine/SKILL.md)。
