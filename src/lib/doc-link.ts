import { localePath, type Locale } from "~/i18n/config";

/** Authors can use the English site path in both languages. Asset and external URLs are shared. */
export function localiseDocHref(href: string, locale: Locale): string {
  if (locale === "en" || !href.startsWith("/") || href.startsWith("//")) return href;
  const path = href.split(/[?#]/, 1)[0];
  if (path === `/${locale}` || path.startsWith(`/${locale}/`) || /\.[a-z0-9]+$/i.test(path)) return href;
  return localePath(locale, href);
}
