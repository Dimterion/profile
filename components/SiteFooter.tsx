import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");

  return new Date().getFullYear();
}

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/Dimterion",
  },
  {
    label: "Medium",
    href: "https://medium.com/@Dimterion",
  },
];

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const currentYear = await getCurrentYear();

  return (
    <footer className="mt-20 border-t border-neutral-200 py-8 dark:border-neutral-800">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {t("copyright", { year: currentYear })}
        </p>

        <nav aria-label="Social links">
          <ul className="flex gap-6">
            {socialLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-neutral-600 underline-offset-4 transition-colors hover:text-neutral-900 hover:underline dark:text-neutral-400 dark:hover:text-neutral-100"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
