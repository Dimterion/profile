import { getTranslations } from "next-intl/server";

export async function SiteHeader() {
  const t = await getTranslations("Navigation");

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/80 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/80">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
        <a
          href="#top"
          className="text-sm font-semibold text-neutral-900 dark:text-neutral-100"
        >
          {t("home")}
        </a>

        <nav className="flex items-center gap-6 text-sm">
          <a
            href="#projects"
            className="text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
          >
            {t("projects")}
          </a>

          <a
            href="#posts"
            className="text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
          >
            {t("posts")}
          </a>

          <a
            href="#contact"
            className="text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
          >
            {t("contact")}
          </a>
        </nav>
      </div>
    </header>
  );
}
