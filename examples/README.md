# 示例（待实现）

Phase 4 将创建以下最小示例，验证**同一个 Core 包**可适配三种项目：

| 目录 | 验证目标 |
| --- | --- |
| `astro-basic/` | Astro + 原生 CSS，RTL / 默认回退 |
| `astro-tailwind-v3/` | `theme.extend` 与项目自定义 utility 映射 |
| `astro-tailwind-v4/` | `@theme` + CSS Variables 运行时映射 |
| `astro-dynamic-locale/` | 新增 CMS 语言无需重新构建、SSR 请求隔离 |

每个示例只做主题映射演示，不引入 Core 中的 CSS / 字体 / CMS 依赖。接入前遵循 [迁移工作流](../docs/migration.md)。
