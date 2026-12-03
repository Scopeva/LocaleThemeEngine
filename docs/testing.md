# 测试要求

> 任何 Core 变更都必须带对应测试。未实际执行的测试不得声称通过。

## 1. Core 单元测试

- Locale 标准化（BCP 47、大小写、空格、Region、Script）
- Alias 匹配
- Theme Mapping
- Typography Mapping
- Direction Mapping
- Default Fallback
- 未知 Locale
- 非法配置
- 嵌套配置合并
- 并发调用隔离

## 2. Astro 集成测试

- 现有动态 Locale 正确传入
- SSR 输出正确 HTML 属性（`lang` / `dir` / `data-*`）
- Middleware 与 Layout 数据一致
- 不产生 Hydration 不一致
- 不影响现有动态语言路由

## 3. 浏览器测试

- English LTR
- Arabic RTL
- Chinese CJK
- 未知语言 → Default Theme
- Mobile / Tablet / Desktop
- Tailwind v3 / Tailwind v4 / 原生 CSS

## 4. 强制：动态语言回归测试

模拟一个应用构建时未知的新语言，验证：

1. 现有 Astro 路由层接受该 Locale
2. Core 成功解析该 Locale
3. 默认或分组主题生效
4. 原 Locale 保持不变
5. 主题解析无需重新构建

## 5. 强制：SSR 请求隔离测试

验证不同请求的 Theme Context 不会相互污染（无共享可变状态）。

## 6. 阶段对应

| 阶段 | 测试重点 |
| --- | --- |
| Phase 1 Core | 单元测试全部通过 |
| Phase 2 Astro | SSR 属性、路由无回归 |
| Phase 3 JossBridge | Arabic RTL、未知语言回退、新语言免重建 |
| Phase 4 示例 | 一个 Core 适配原生 CSS / v3 / v4 |
| Phase 5 发布 | 类型声明、ESM 导出、包路径、CI |
