import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getStories } from "@/lib/stories";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Stories");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function StoriesPage() {
  const t = await getTranslations("Stories");
  const stories = await getStories();

  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <header className="mb-12">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          {t("title")}
        </h1>

        <p className="mt-4 max-w-prose text-neutral-600 dark:text-neutral-400">
          {t("description")}
        </p>
      </header>

      {stories.length === 0 ? (
        <p className="text-neutral-600 dark:text-neutral-400">
          No stories yet.
        </p>
      ) : (
        <div className="grid gap-6">
          {stories.map((story) => (
            <article
              key={story.slug}
              className="rounded-lg border border-neutral-200 p-6 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
            >
              <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
                {story.title}
              </h2>

              {story.summary ? (
                <p className="mt-2 text-neutral-600 dark:text-neutral-400">
                  {story.summary}
                </p>
              ) : null}

              {story.publishedAt ? (
                <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-500">
                  {t("published")}: {story.publishedAt}
                </p>
              ) : null}

              <Link
                href={`/stories/${story.slug}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-neutral-900 transition-colors hover:text-neutral-600 dark:text-neutral-100 dark:hover:text-neutral-400"
              >
                {t("readStory")}
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
