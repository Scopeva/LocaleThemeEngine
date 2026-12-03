# @scopeva/locale-theme

> 尚未实现。本目录是 v1.0 单一 npm 包的预留位置。

计划结构（见[架构](../../docs/architecture.md)与 [API 契约](../../docs/api-contract.md)）：

```text
src/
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
tests/
package.json
tsconfig.json
```

实现顺序：Phase 1 Core → Phase 2 Astro 接入。开始前请阅读 [`SKILL.md`](../../skills/locale-theme-engine/SKILL.md)。
