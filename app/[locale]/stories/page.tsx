import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getStories } from "@/lib/stories";
import { getLocalizedAlternates } from "@/i18n/metadata";

type StoriesPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({
  params,
}: StoriesPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Stories" });
  const title = t("title");
  const description = t("description");

  return {
    title,
    description,
    alternates: getLocalizedAlternates(locale, "/stories"),
    openGraph: {
      title,
      description,
      url: `/${locale}/stories`,
    },
  };
}

export default function StoriesPage({ params }: StoriesPageProps) {
  return (
    <section>
      <StoriesHeader />

      <Suspense fallback={<StoriesListSkeleton />}>
        <StoriesList params={params} />
      </Suspense>
    </section>
  );
}

async function StoriesHeader() {
  const t = await getTranslations("Stories");

  return (
    <header className="mb-12">
      <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
        {t("title")}
      </h1>

      <p className="mt-4 max-w-prose text-neutral-600 dark:text-neutral-400">
        {t("description")}
      </p>
    </header>
  );
}

function StoriesListSkeleton() {
  return (
    <div className="grid gap-6">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="rounded-lg border border-neutral-200 p-6 dark:border-neutral-800"
        >
          <div className="h-6 w-2/3 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-3 h-4 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-2 h-4 w-4/5 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-5 h-4 w-28 rounded bg-neutral-200 dark:bg-neutral-800" />
        </div>
      ))}
    </div>
  );
}

async function StoriesList({ params }: StoriesPageProps) {
  const { locale } = await params;
  const t = await getTranslations("Stories");
  const stories = await getStories(locale);

  if (stories.length === 0) {
    return (
      <p className="text-neutral-600 dark:text-neutral-400">{t("empty")}</p>
    );
  }

  return (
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
  );
}
