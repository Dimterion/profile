import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";

async function getCurrentYear() {
  "use cache";

  cacheLife("max");

  return new Date().getFullYear();
}

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const year = await getCurrentYear();

  return (
    <footer className="border-t border-neutral-200 py-8 dark:border-neutral-800">
      <div className="mx-auto max-w-3xl px-6">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {t("copyright", { year })}
        </p>
      </div>
    </footer>
  );
}
