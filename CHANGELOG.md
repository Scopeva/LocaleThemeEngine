# Changelog

## 1.0.0-rc.1

首个公开候选版本。

- Core：BCP 47 标准化、alias、locale group、Theme / Typography / Direction 独立解析、默认回退、配置校验、不可变上下文；零运行时依赖
- Astro：轻量 `getThemeContext` 访问器，SSR 请求隔离
- 覆盖：22 项单元测试、3 个示例（原生 CSS / Tailwind v3 / v4）构建与 SSR 属性验证
- 范围：v1.0 不提供配置合并 API，不内置 CMS / CSS / 字体 / 设备识别
