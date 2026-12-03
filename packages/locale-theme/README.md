# @scopeva/locale-theme

Lightweight, CMS-independent, CSS-framework-independent locale theme context resolver.

## Usage

```ts
import { createLocaleTheme } from "@scopeva/locale-theme";

const engine = createLocaleTheme({
  defaultLocale: "en",
  defaultTheme: "theme-default",
  defaultTypography: "type-default",
  defaultDirection: "ltr",
  localeGroups: { arabic: ["ar", "fa", "ur"], cjk: ["zh", "ja", "ko"] },
  directionOverrides: { ar: "rtl", fa: "rtl", ur: "rtl" },
  themeOverrides: { ar: "theme-arabic" },
  typographyOverrides: { ar: "type-arabic" },
});

const theme = engine.resolveTheme({ locale: "ar", page: "product-detail" });
// { locale: "ar", direction: "rtl", theme: "theme-arabic", typography: "type-arabic", page: "product-detail" }
```

Astro (middleware sets `context.locals.theme`; Layout reads it):

```ts
import { getThemeContext } from "@scopeva/locale-theme/astro";
const theme = getThemeContext(Astro.locals);
```

Full contract: [docs/api-contract.md](../../docs/api-contract.md). Architecture rules: [SKILL.md](../../skills/locale-theme-engine/SKILL.md).

## Scripts

- `pnpm build` — ESM + type declarations into `dist/`
- `pnpm typecheck` — strict TypeScript check
- `pnpm test` — 22 Node built-in tests (no test-framework dependency)

Zero runtime dependencies.
