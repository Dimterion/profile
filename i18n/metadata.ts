import { routing } from "@/i18n/routing";

export function getLocalizedAlternates(
  locale: string,
  pathname: string,
  locales: readonly string[] = routing.locales,
) {
  return {
    canonical: `/${locale}${pathname}`,
    languages: Object.fromEntries(
      locales.map((supportedLocale) => [
        supportedLocale,
        `/${supportedLocale}${pathname}`,
      ]),
    ),
  };
}
