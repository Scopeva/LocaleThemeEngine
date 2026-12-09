import { createLocaleTheme } from "@scopeva/locale-theme";
import { defineMiddleware } from "astro:middleware";
import themeConfig from "./theme/config";

const engine = createLocaleTheme(themeConfig);
const defaultLocale = themeConfig.defaultLocale;

// Reuses the URL prefix as the locale source; no CMS request, no second detector.
// Host projects should pass the locale from their own router instead.
function localeFromPath(pathname: string): string {
  const segment = pathname.split("/").filter(Boolean)[0];
  if (!segment || !/^[a-z]{2,3}(?:-[a-z]{4}|-[a-z]{2}|-[0-9]{3})?$/i.test(segment)) {
    return defaultLocale;
  }
  return segment;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const page = context.url.pathname === "/" ? "home" : "product-detail";
  let lang = localeFromPath(context.url.pathname);
  let theme: ReturnType<typeof engine.resolveTheme>;

  try {
    theme = engine.resolveTheme({ locale: lang, page });
  } catch {
    // Malformed locale must not block the page.
    lang = defaultLocale;
    theme = engine.resolveTheme({ locale: lang, page });
  }

  context.locals.lang = lang;
  context.locals.theme = theme;
  return next();
});
