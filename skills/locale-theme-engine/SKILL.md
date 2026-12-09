---
name: locale-theme-engine
description: "Use when developing, integrating, debugging, or reviewing @scopeva/locale-theme or an Astro project that uses it. Covers Core locale resolution, theme configuration, Astro middleware and layout integration, RTL/LTR mapping, Tailwind v3/v4 and native CSS integration, bug fixing, code review, and version upgrades. Enforces CMS independence, CSS-framework independence, runtime dynamic locales, SSR request isolation, and preservation of existing routing and styling."
---

# Locale Theme Engine Agent Skill

Agent-portable, vendor-neutral. Link or copy this file into Codex / Pi / OpenCode / any Agent that supports `SKILL.md`.

---

## 1. Purpose

This Skill defines the development rules for Locale Theme Engine and its integration into Astro projects. Its purpose is to ensure that all Agents follow the same architecture and do not independently change established technical decisions.

This Skill applies to:

- Core development
- Astro integration
- Theme configuration
- Locale resolution
- RTL/LTR adaptation
- Tailwind integration
- Existing Astro project integration
- Bug fixing
- Code review
- Version upgrades

Read this Skill before modifying any related source code.

---

## 2. Product Definition

Locale Theme Engine is a lightweight, CMS-independent, CSS-framework-independent theme context resolver. It converts a current Locale and project configuration into a normalized theme context. It does not provide visual themes. The website owns all visual resources and styles.

### Core responsibilities

- Locale normalization
- Locale matching
- Theme mapping
- Typography mapping
- Direction resolution
- Default theme fallback
- Configuration validation
- Immutable theme context generation
- Astro integration

### Non-responsibilities

Core **MUST NOT**:

- Fetch CMS data
- Connect to Strapi, Directus, Sanity, or other CMS
- Maintain a fixed CMS locale registry
- Provide CSS or SCSS
- Provide fonts or font files
- Provide brand colors
- Provide UI components
- Depend on Tailwind
- Depend on Vue
- Determine device type using User-Agent
- Implement responsive layouts
- Generate website-specific CSS
- Modify the website's existing styling automatically

These restrictions are architectural invariants.

---

## 3. Mandatory Architecture Rules

### Rule 1: CMS independence

All external language data must be supplied by the Astro project. The package must never directly request:

- CMS APIs
- Locale endpoints
- External services
- Runtime network resources

When integrating another CMS, only the Astro project's data-fetching and normalization layer should change.

### Rule 2: Runtime Locale support

The engine MUST support arbitrary valid Locale values at runtime. Never assume that the list of available languages is fixed during compilation. A newly enabled CMS language must be resolvable without rebuilding the website, provided the existing Astro routing mechanism already supports that language.

Do not replace an existing dynamic language routing implementation with Astro's static i18n locale registry unless explicitly requested.

### Rule 3: Existing routing preservation

When integrating into an existing Astro project:

- Inspect the current Middleware
- Understand how Locale is resolved
- Identify how language URL prefixes are handled
- Reuse the existing Locale source
- Add theme resolution without changing routing behavior
- Never rewrite the existing multilingual routing system as part of a theme integration task

### Rule 4: CSS framework independence

Core MUST NOT depend on:

- Tailwind CSS
- Bootstrap
- UnoCSS
- Sass
- PostCSS
- Any specific CSS framework

The engine exposes stable HTML attributes and theme context. The website decides how those values map to its CSS system.

### Rule 5: Existing styling preservation

When integrating into an existing project:

- Preserve existing CSS files
- Preserve existing SCSS files
- Preserve existing font resources
- Preserve existing Tailwind configuration
- Preserve existing responsive rules
- Preserve existing component styles

Do not replace the site's styling architecture merely to integrate Locale Theme Engine.

### Rule 6: Device independence

Device adaptation belongs to CSS. Do not implement server-side Mobile/Tablet/Desktop detection as the primary responsive mechanism. Use:

- CSS Media Queries
- CSS Container Queries
- CSS Logical Properties
- CSS Custom Properties

Middleware User-Agent information may remain for analytics or unrelated business logic.

### Rule 7: SSR request isolation

Theme resolution must be stateless or use immutable configuration. Never use shared mutable request state such as:

```js
globalThis.currentLocale = locale;
```

Every request must independently resolve its own Theme Context.

### Rule 8: Explicit fallback

Unknown locales must not cause theme resolution to fail. They must:

- Preserve the original Locale
- Use the configured default Theme
- Use the configured default Typography
- Use an appropriate default direction
- Produce a development warning when useful

Do not silently replace the current Locale with the default language. Theme fallback must never become content fallback.

---

## 4. Project Integration Workflow

Before modifying an Astro project, follow this workflow.

**Step 1: Inspect the project.** Inspect `package.json`, `astro.config.*`, `src/middleware.*`, existing locale utility functions, existing Layout components, existing CSS entry points, Tailwind configuration if present, existing font resources, existing RTL rules, existing responsive CSS. Do not assume that the project uses Astro's built-in i18n routing.

**Step 2: Identify the Locale source.** Determine exactly how the project identifies the current language. Examples: Middleware path detection, CMS locale configuration, custom locale utility, existing request context. Reuse the existing source. Do not add a second independent Locale detection mechanism.

**Step 3: Inspect existing CSS architecture.** Determine whether the project uses native CSS, Sass/SCSS, Tailwind v3, Tailwind v4, or multiple styling systems. Identify existing semantic tokens and language-specific styles. Do not assume all visual parameters need to be converted to CSS Variables.

**Step 4: Define project configuration.** Create a project-level Theme configuration:

```ts
export default {
  defaultLocale: "en",
  defaultTheme: "theme-default",
  defaultTypography: "type-default",
  defaultDirection: "ltr",

  localeGroups: {
    latin: ["en", "de", "fr"],
    arabic: ["ar", "fa", "ur"],
    cjk: ["zh", "ja", "ko"],
  },

  directionOverrides: {
    ar: "rtl",
    fa: "rtl",
    ur: "rtl",
  },

  themeOverrides: {
    ar: "theme-arabic",
  },

  typographyOverrides: {
    ar: "type-arabic",
  },
};
```

These are project-owned settings, not Core defaults. Only define actual exceptions.

**Step 5: Integrate Core.** Use the current Locale supplied by the existing project:

```ts
const theme = engine.resolveTheme({
  locale: context.locals.lang,
});
```

Store the result in request-local context. Never modify the original language routing behavior.

**Step 6: Integrate Astro Layout.** Expose the normalized context through HTML:

```astro
<html
  lang={theme.locale}
  dir={theme.direction}
  data-locale={theme.locale}
  data-theme={theme.theme}
  data-typography={theme.typography}
>
```

Add `data-page-theme` only when a page-specific context is needed.

**Step 7: Integrate existing CSS.** Use the existing stylesheets. Only add the required theme selectors:

```css
[data-theme="theme-arabic"] {
  --site-font: "Project Arabic", sans-serif;
}
```

Do not move CSS into the npm package.

**Step 8: Verify behavior.** Test: existing default language, existing RTL language, newly added CMS language, unknown Locale, default theme fallback, mobile layout, tablet layout, desktop layout, SSR isolation.

---

## 5. Locale Resolution Rules

Use BCP 47-compatible Locale handling. Preserve meaningful language, script, and region information. Do not blindly reduce every Locale to its first two characters.

Resolution priority:

1. Explicit Locale configuration
2. Explicit alias
3. Script/Region-specific mapping
4. Project Locale Group
5. Language-level mapping
6. Default Theme fallback

Direction priority:

1. Explicit Locale direction
2. Explicit script or language direction rule
3. Configured default direction

Theme, Typography, and Direction must resolve independently. Do not assume that using the same Theme requires using the same Typography.

---

## 6. Naming Conventions

Use stable identifiers. Recommended conventions:

- Locale: BCP 47
- Theme: `theme-{name}`
- Typography: `type-{name}`
- Page: lowercase kebab-case

Examples:

```text
ar
ar-SA
zh-CN

theme-default
theme-arabic
theme-cjk

type-default
type-arabic
type-cjk

product-detail
product-list
home
```

Theme names MUST NOT depend on translated language display names. Never use mutable CMS display names as internal identifiers.

---

## 7. Tailwind Integration Rules

Do not attempt to make every existing Tailwind utility dynamically change. Keep structural classes unchanged. Use project semantic tokens for values that need locale-specific adjustment:

- Font family
- Title size
- Body size
- Line height
- Direction-sensitive spacing
- Component dimensions

For Tailwind v4, use `@theme` to define build-time utility mappings and CSS Variables for runtime values. For Tailwind v3, use `theme.extend` and project-defined utilities.

Never construct dynamic Tailwind class names at runtime.

Bad:

```js
const className = `text-${fontSize}`;
```

Preferred:

```html
<h1 class="text-site-title">...</h1>
```

Do not add a Tailwind dependency to Core.

---

## 8. RTL/LTR Rules

Always use the HTML `dir` attribute as the primary direction source. Prefer CSS Logical Properties:

- `margin-inline-start`
- `margin-inline-end`
- `padding-inline-start`
- `padding-inline-end`
- `border-inline-start`
- `border-inline-end`
- `text-align: start`

Avoid hard-coded left/right values in reusable components when direction-sensitive behavior is intended.

Do **not** mirror:

- Logos
- Product images
- Photographs
- Text
- Icons that have no directional meaning

Use `bdi` or explicit LTR direction for URLs, email addresses, phone numbers, and other mixed-direction content.

---

## 9. Device Responsive Rules

The engine must not own device breakpoints. The project controls mobile, tablet, desktop, responsive spacing, responsive typography, and responsive layouts.

Recommended initial breakpoints (project defaults, not mandatory Core values):

- Mobile: 0–767px
- Tablet: 768–1199px
- Desktop: 1200px and above

Use Container Queries for reusable components where appropriate.

---

## 10. Configuration and Merge Rules

v1.0 does not provide a configuration-merging API. Overrides are expressed directly in the project config; Core only validates and normalizes it. If merging is added later:

- Objects recursively merge
- Primitive values override
- Arrays replace entirely
- `undefined` means no override
- `null` must have explicitly documented semantics
- Invalid keys must be rejected or warned about

Never use shallow object assignment for nested Theme configuration. Do not silently discard invalid configuration.

---

## 11. Astro SSR Rules

Theme resolution must happen before the page's main HTML is rendered. Do not use client-side initialization as the primary way to set direction or theme.

Avoid:

- Initial LTR followed by client-side RTL
- Default theme followed by client-side theme switching
- Reading CMS Locale data on every request
- Module-level mutable state
- Hydration-dependent Theme Context

Theme Context should be generated synchronously from the current Locale and project configuration whenever possible.

---

## 12. Development and Debugging

When debugging a theme issue:

1. Identify the current Locale
2. Inspect the resolved Theme Key
3. Inspect Typography Key
4. Inspect Direction
5. Inspect HTML attributes
6. Inspect matching CSS selectors
7. Inspect responsive media queries
8. Determine whether the problem belongs to Core or project CSS

Do not modify Core to solve a project-specific CSS problem. When useful, provide a debug representation:

```json
{
  "locale": "ar",
  "theme": "theme-arabic",
  "typography": "type-arabic",
  "direction": "rtl"
}
```

---

## 13. Testing Requirements

Every Core change must include appropriate tests.

**Unit tests:** locale normalization, alias matching, theme resolution, typography resolution, direction resolution, default fallback, unknown Locale, invalid configuration, concurrent request isolation.

**Astro integration tests:** existing dynamic Locale integration, HTML `lang` output, HTML `dir` output, theme attribute output, SSR behavior, no routing regression.

**Browser tests:** LTR, RTL, CJK, unknown Locale, mobile, tablet, desktop, Tailwind v3, Tailwind v4, native CSS.

**Dynamic Locale test — mandatory.** Simulate a newly enabled Locale that was not known when the application was initially built. Verify that: the existing Astro routing layer accepts the Locale, Core resolves the Locale, default or grouped Theme is applied, the original Locale remains unchanged, and no rebuild is required for theme resolution.

---

## 14. Forbidden Changes

Unless explicitly requested, Agents **MUST NOT**:

- Replace dynamic Locale routing with static Astro i18n registration
- Add CMS requests to Core
- Add CMS SDK dependencies
- Add CSS or font resources to Core
- Add Tailwind dependencies to Core
- Add Vue dependencies to Core
- Implement device detection in Core
- Introduce runtime CSS file loading
- Rewrite the existing website CSS
- Generate a separate complete theme for every Locale
- Create device-specific HTML versions
- Add global mutable Theme state
- Modify CMS schemas to support Theme Engine
- Introduce a second Locale source
- Silently convert an unknown Locale into the default Locale

If a requested implementation appears to require violating one of these rules, explain the architectural conflict before changing the design.

---

## 15. Code Review Checklist

Before completing a task, verify:

- Core has no CMS dependency
- Core has no CSS or font assets
- Core has no CSS framework dependency
- Runtime Locale is supported
- Existing Astro routing is preserved
- Theme and Locale are independent
- Theme and Typography resolve independently
- Unknown Locale has a safe fallback
- RTL/LTR is correctly resolved
- No global mutable request state exists
- Existing CSS is preserved
- Tailwind integration uses static utility classes
- Responsive rules remain in project CSS
- Tests cover the modified behavior
- Public API changes are documented
- Package build succeeds

---

## 16. Required Agent Completion Report

Every completed implementation task must report:

- What changed
- Which package or project files changed
- Whether Core architecture was modified
- Whether existing Locale routing was modified
- Whether existing CSS was modified
- Which tests were executed
- Test results
- Remaining limitations
- Whether a version or migration change is required

Do not claim tests passed unless they were actually executed.

---

## 17. Architecture Priority

When implementation convenience conflicts with established architecture, follow this priority:

1. Preserve existing dynamic Locale behavior
2. Preserve CMS independence
3. Preserve CSS framework independence
4. Preserve SSR request isolation
5. Preserve default inheritance
6. Preserve existing project styling
7. Minimize Core responsibilities
8. Prefer simple implementations over unnecessary abstractions

The purpose of this Skill is to keep Locale Theme Engine lightweight, reusable, predictable, and independent of individual websites.
