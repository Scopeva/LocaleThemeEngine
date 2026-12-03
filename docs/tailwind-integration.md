# Tailwind / CSS 集成

## 1. CSS 归属

CSS、SCSS、字体、颜色、布局完全由项目管理。Core 只输出 HTML 属性与 Theme Context，不含任何 CSS 资源。禁止把 CSS 移入 npm 包。

Layout 输出：

```astro
<html
  lang={theme.locale}
  dir={theme.direction}
  data-locale={theme.locale}
  data-theme={theme.theme}
  data-typography={theme.typography}
  data-page-theme={theme.page}
>
```

## 2. Tailwind v4

用 `@theme` 做构建期 token 映射，运行时值走 CSS Variables：

```css
@import "tailwindcss";

@theme {
  --font-site: var(--site-font);
  --text-site-title: var(--site-title-size);
}

:root {
  --site-font: Arial, sans-serif;
  --site-title-size: 32px;
}

[data-theme="theme-arabic"] {
  --site-font: "Project Arabic", sans-serif;
  --site-title-size: 30px;
}

@media (max-width: 767px) {
  [data-theme="theme-arabic"] { --site-title-size: 24px; }
}
```

```html
<h1 class="font-site text-site-title">...</h1>
```

## 3. Tailwind v3

通过项目自己的 `theme.extend` 与自定义 Utilities 实现映射。Core 不需要知道 Tailwind 版本，也不添加 Tailwind 依赖。

## 4. 原生 CSS

```css
[data-theme="theme-arabic"] { --font-title: 30px; }
```

## 5. 静态类名规则

不要动态拼接 Tailwind 类名（Tailwind 扫描不到）：

```js
// 错误
const className = `text-${fontSize}`;
```

```html
<!-- 正确 -->
<h1 class="text-site-title">...</h1>
```

只把需要按语言调整的值（字体、标题/正文字号、行高、方向敏感间距、组件尺寸）做成语义 token，其余结构类名保持不变。

## 6. 设备适配

设备断点归项目 CSS 管理，Core 不实现 Device Resolver，也不做服务端 User-Agent 识别。

| 设备 | 范围 |
| --- | --- |
| Mobile | 0–767px |
| Tablet | 768–1199px |
| Desktop | 1200px 及以上 |

使用 CSS Logical Properties 与 Container Queries。详见 [RTL / LTR](rtl-support.md)。
