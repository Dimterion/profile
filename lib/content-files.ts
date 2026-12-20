import fs from "node:fs/promises";
import path from "node:path";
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