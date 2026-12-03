# 迁移与项目集成

## 1. 集成工作流（Agent 必须遵守）

修改任何现有 Astro 项目前：

1. **检查项目**：`package.json`、`astro.config.*`、`src/middleware.*`、现有 locale 工具函数、Layout、CSS 入口、Tailwind 配置、字体资源、RTL 规则、响应式 CSS。不要假设项目使用 Astro 内置 i18n。
2. **定位 Locale 来源**：确认语言由 Middleware 路径检测、CMS 配置、自定义工具还是请求上下文决定；复用该来源，不新增第二套检测机制。
3. **检查 CSS 架构**：判断是原生 CSS、Sass/SCSS、Tailwind v3/v4 还是混合；识别现有语义 token 与语言专属样式。
4. **定义项目配置**：见[配置](configuration.md)，只写实际例外。
5. **接入 Core**：复用现有 Locale，结果存入 request-local context，不改路由。
6. **接入 Layout**：输出 `lang` / `dir` / `data-*` 属性。
7. **接入 CSS**：只追加必要的主题选择器，保留原样式。
8. **验证**：默认语言、RTL 语言、新增 CMS 语言、未知 Locale、回退、三档断点、SSR 隔离。

## 2. 保留项（不得破坏）

- 现有 Strapi i18n / CMS 语言机制
- 现有多语言路由
- 现有 CSS / SCSS / 字体资源
- 现有 Tailwind 配置
- 现有响应式规则
- 现有组件样式

禁止以「接入主题引擎」为由重写网站样式架构。

## 3. 问题归属判断

主题问题先判断属于引擎还是网站视觉层：

1. 当前 Locale → Theme Key → Typography Key → Direction
2. HTML 属性 → 匹配的 CSS 选择器 → 响应式媒体查询
3. 若属性正确而样式不对，问题在网站 CSS；不得修改 Core 去解决项目专属 CSS 问题。

调试时可输出：

```json
{
  "locale": "ar",
  "theme": "theme-arabic",
  "typography": "type-arabic",
  "direction": "rtl",
  "fallbackUsed": false
}
```

## 4. 发布与版本

v1.0 后公开 API 变更必须更新 [API 契约](api-contract.md)并补兼容性测试，遵循 Semantic Versioning。接入 JossBridge 等真实项目属于 Phase 3，须在 Core 单元测试通过后执行。
