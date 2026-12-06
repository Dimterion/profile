"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function HomeLink() {
  const t = useTranslations("Navigation");
  const pathname = usePathname();

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (pathname !== "/") {
      return;
    }

    event.preventDefault();

    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <Link
      href="/"
      onClick={handleClick}
      className="text-sm font-semibold text-neutral-900 dark:text-neutral-100"
    >
      {t("home")}
    </Link>
  );
}
