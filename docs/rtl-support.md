# RTL / LTR 支持

## 1. 方向解析优先级

1. 完整 Locale Direction Override
2. 明确的 Script / Locale 方向规则
3. 项目默认方向

方向与 Theme、Typography 独立解析：共用同一主题的语言可以有不同方向，不得相互拖累回退。

## 2. HTML `dir` 是主要方向来源

Layout 始终输出 `dir={theme.direction}`，SSR 时即确定方向，禁止先 LTR 后客户端切 RTL（会造成闪烁与 Hydration 不一致）。

## 3. 优先使用 CSS Logical Properties

```css
margin-inline-start;
margin-inline-end;
padding-inline-start;
padding-inline-end;
border-inline-start;
border-inline-end;
text-align: start;
```

避免在可复用组件中写死 `left` / `right`。

## 4. 不要镜像的内容

以下元素在 RTL 下**不要**镜像：

- Logo
- 产品图片
- 照片
- 文本
- 无方向含义的图标

## 5. 混合方向内容

URL、邮箱、电话等使用 `<bdi>` 或显式 `dir="ltr"`，避免双向文本重排问题。
