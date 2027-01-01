import path from "node:path";
import fs from "node:fs/promises";
import { routing } from "@/i18n/routing";

export async function getMarkdownSlugs(directory: string): Promise<string[]> {
  const filesByLocale = await Promise.all(
    routing.locales.map(async (locale) => {
      try {
        return await fs.readdir(path.join(directory, locale));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") {
          return [];
        }

        throw error;
      }
    }),
  );

  return [
    ...new Set(
      filesByLocale
        .flat()
        .filter((file) => file.endsWith(".md"))
        .map((file) => file.slice(0, -3))
        .filter((slug) => /^[a-z0-9-]+$/.test(slug)),
    ),
  ].sort();
}

export async function hasLocalizedMarkdown(
  directory: string,
  locale: string,
  slug: string,
): Promise<boolean> {
  try {
    await fs.access(path.join(directory, locale, `${slug}.md`));
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return false;
    }

    throw error;
  }
}

export async function readLocalizedMarkdown(
  directory: string,
  locale: string,
  slug: string,
  defaultLocale: string,
): Promise<string> {
  const localizedPath = path.join(directory, locale, `${slug}.md`);

  try {
    return await fs.readFile(localizedPath, "utf8");
  } catch (error) {
    if (
      locale !== defaultLocale &&
      (error as NodeJS.ErrnoException).code === "ENOENT"
    ) {
      return fs.readFile(
        path.join(directory, defaultLocale, `${slug}.md`),
        "utf8",
      );
    }

    throw error;
  }
}
