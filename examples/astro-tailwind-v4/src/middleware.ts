import { createLocaleTheme } from "@scopeva/locale-theme";
import { defineMiddleware } from "astro:middleware";
import themeConfig from "./theme/config";

const engine = createLocaleTheme(themeConfig);

// Reuses the URL prefix as the locale source; no CMS request, no second detector.
function localeFromPath(pathname: string): string {
  const segment = pathname.split("/").filter(Boolean)[0];
  return segment && /^[a-z]{2,3}(?:-[a-z]{2,4})?$/i.test(segment) ? segment : "en";
}

export const onRequest = defineMiddleware(async (context, next) => {
  const lang = localeFromPath(context.url.pathname);
  context.locals.lang = lang;
  context.locals.theme = engine.resolveTheme({
    locale: lang,
    page: context.url.pathname === "/" ? "home" : "product-detail",
  });
  return next();
});
