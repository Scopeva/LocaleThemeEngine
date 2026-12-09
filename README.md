# Locale Theme Engine

> **v1.0 rc**：Core 与 Astro 接入已实现，npm 包为 `@scopeva/locale-theme`。

Locale Theme Engine 是一个独立、轻量、与 CMS 和 CSS 框架无关的**多语言主题上下文解析引擎**。它把 Astro 项目传入的当前 Locale 和项目级主题配置，解析为稳定、不可变的主题上下文（Theme Context），供网站**已有的** CSS / Tailwind 系统消费。

它不提供视觉主题，不访问 CMS，不包含 CSS、字体或任何具体品牌资源。

## 核心定位

- **Runtime Locale Resolution**：语言在运行时由 Astro 项目提供，新增 CMS 语言无需重新构建。
- **Configuration-driven Theme Mapping**：主题映射由每个项目自己定义，Core 不内置语言主题。
- **数据与视觉分离**：数据层（Astro / CMS）→ 引擎层（本包）→ 视觉层（网站 CSS）。

## 仓库结构

```text
locale-theme-engine/
├── packages/                       # @scopeva/locale-theme 源码
│   └── locale-theme/
├── skills/
│   └── locale-theme-engine/
│       └── SKILL.md                # 编码 Agent 的长期架构约束
├── docs/                           # 架构与实施文档
│   ├── implementation-plan.md
│   ├── architecture.md
│   ├── api-contract.md
│   ├── configuration.md
│   ├── cms-integration.md
│   ├── tailwind-integration.md
│   ├── rtl-support.md
│   ├── migration.md
│   └── testing.md
├── examples/                       # 接入示例（已实现）
│   ├── astro-basic/                # 含动态新语言验证
│   ├── astro-tailwind-v3/
│   └── astro-tailwind-v4/
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

## 文档索引

| 文档 | 内容 |
| --- | --- |
| [完整实施方案](docs/implementation-plan.md) | v1.0 实施方案（定位、架构、阶段、验收标准） |
| [架构](docs/architecture.md) | 核心架构原则、仓库与包结构、最终架构原则 |
| [API 契约](docs/api-contract.md) | 公开 API、输入/输出数据契约、解析优先级 |
| [配置](docs/configuration.md) | Theme 配置、Locale 标准化与匹配、配置合并规则 |
| [CMS 集成](docs/cms-integration.md) | 动态语言、未知语言回退、CMS 更换 |
| [Tailwind / CSS 集成](docs/tailwind-integration.md) | 原生 CSS、Tailwind v3/v4、设备适配 |
| [RTL / LTR](docs/rtl-support.md) | 方向解析、逻辑属性、RTL 规则 |
| [迁移与项目集成](docs/migration.md) | 现有 Astro 项目接入工作流 |
| [测试](docs/testing.md) | 单元 / 集成 / 浏览器 / 回归测试要求 |

## Agent Skill

[`skills/locale-theme-engine/SKILL.md`](skills/locale-theme-engine/SKILL.md) 是编码 Agent 的长期约束。它不只是「如何使用引擎」的说明，还强制约束 Agent **不得**：

- 引入 CSS / 字体到 Core
- 让 Core 访问 CMS
- 固定 CMS Locale 列表
- 破坏现有动态语言路由
- 通过 User-Agent 控制响应式
- 省略 SSR 请求隔离与对应测试

可链接或复制到 Codex / Pi / OpenCode 等支持 `SKILL.md` 的 Agent 目录，切换编码 Agent 时无需重新解释项目架构。

## 状态

- [x] 完整实施方案
- [x] Agent Skill
- [x] 文档与仓库骨架
- [x] Phase 1 — Core（21 项测试、类型检查、ESM + `.d.ts` 构建通过）
- [x] Phase 2 — Astro SSR 接入（HTML 属性经真机 SSR 请求验证）
- [ ] Phase 3 — 真实项目验证（JossBridge，需外部项目）
- [x] Phase 4 — 三个跨项目示例（原生 CSS / Tailwind v3 / v4 均构建通过）
- [ ] Phase 5 — 发布 `1.0.0-rc.1`（打包已就绪；需 npm 登录与发布授权）

## 开发

```bash
pnpm install
pnpm --filter @scopeva/locale-theme test
pnpm --filter @scopeva/locale-theme build
```
