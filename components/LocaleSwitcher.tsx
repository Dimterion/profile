"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("Navigation");

  const nextLocale = locale === "en" ? "fr" : "en";
  const nextLocaleLabel = nextLocale === "en" ? "EN" : "FR";

  function handleSwitch() {
    const search = window.location.search;
    const hash = window.location.hash;

    router.replace(`${pathname}${search}${hash}`, {
      locale: nextLocale,
    });
  }

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={t("switchLocale")}
      className="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-600 transition-colors hover:border-neutral-500 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-500 dark:hover:text-neutral-100"
    >
      {nextLocaleLabel}
    </button>
  );
}
