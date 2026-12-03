# 示例

同一个 Core 包适配三种 CSS 方案，均已通过 `astro build` 与 SSR HTML 属性验证：

| 目录 | 验证目标 | 状态 |
| --- | --- | --- |
| `astro-basic/` | Astro SSR + 原生 CSS；RTL / CJK / 未知语言 / 动态新语言 | 已验证 |
| `astro-tailwind-v3/` | Tailwind v3 + `theme.extend` 静态 utility 映射 | 已验证 |
| `astro-tailwind-v4/` | Tailwind v4 + `@theme` 与 CSS Variables | 已验证 |

动态语言（新增 CMS 语言无需重新构建）由 `astro-basic` 的 `/ja` 路由与 `packages/locale-theme/tests/dynamic-locale.test.ts` 覆盖；无需单独的第四个示例。

验证命令：

```bash
pnpm install
pnpm build                                  # 先构建 Core
pnpm --filter @scopeva/example-astro-basic build
pnpm --filter @scopeva/example-astro-tailwind-v3 build
pnpm --filter @scopeva/example-astro-tailwind-v4 build
```

接入前遵循[迁移工作流](../docs/migration.md)。
