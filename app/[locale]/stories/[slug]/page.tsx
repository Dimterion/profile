import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getLocalizedAlternates } from "@/i18n/metadata";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  getStories,
  getStoryBySlug,
  hasStoryInLocale,
  Story,
} from "@/lib/stories";

export const instant = false;

type StoryPageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: StoryPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const story = await getStoryBySlug(locale, slug);

  if (!story) {
    return {};
  }

  const t = await getTranslations("Stories");

  const availableLocales = (
    await Promise.all(
      routing.locales.map(async (candidate) =>
        (await hasStoryInLocale(candidate, slug)) ? candidate : null,
      ),
    )
  ).filter(
    (candidate): candidate is (typeof routing.locales)[number] =>
      candidate !== null,
  );

  const canonicalLocale =
    availableLocales.find((candidate) => candidate === locale) ??
    routing.defaultLocale;

  const storyPath = `/stories/${slug}`;

  return {
    title: story.metadata.title,
    description: story.metadata.summary ?? t("description"),
    alternates: getLocalizedAlternates(
      canonicalLocale,
      storyPath,
      availableLocales,
    ),
    openGraph: {
      title: story.metadata.title,
      description: story.metadata.summary ?? t("description"),
      url: `/${locale}${storyPath}`,
    },
  };
}

export async function generateStaticParams() {
  return (
    await Promise.all(
      routing.locales.map(async (locale) =>
        (await getStories(locale)).map((story) => ({
          locale,
          slug: story.slug,
        })),
      ),
    )
  ).flat();
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { locale, slug } = await params;
  const story = await getStoryBySlug(locale, slug);

  if (!story) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div>
          <div className="h-6 w-40 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-8 h-10 w-3/4 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-6 h-4 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-2 h-4 w-5/6 rounded bg-neutral-200 dark:bg-neutral-800" />
        </div>
      }
    >
      <StoryContent story={story} />
    </Suspense>
  );
}

async function StoryContent({ story }: { story: Story }) {
  const t = await getTranslations("Stories");
  const { metadata, content } = story;

  return (
    <article>
      <Link
        href="/stories"
        className="inline-flex items-center gap-2 text-sm text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        <span aria-hidden="true">←</span>
        {t("backToStories")}
      </Link>

      <header className="mt-8">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          {metadata.title}
        </h1>

        {metadata.summary ? (
          <p className="mt-4 max-w-prose text-neutral-600 dark:text-neutral-400">
            {metadata.summary}
          </p>
        ) : null}

        {metadata.publishedAt ? (
          <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-500">
            {t("published")}: {metadata.publishedAt}
          </p>
        ) : null}

        {metadata.tags && metadata.tags.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {metadata.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-400"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      <div className="prose prose-neutral dark:prose-invert mt-12 max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </div>
    </article>
  );
}
