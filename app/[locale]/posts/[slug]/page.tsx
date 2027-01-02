import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { routing } from "@/i18n/routing";
import { getLocalizedAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import {
  getLocalPosts,
  getLocalPostBySlug,
  LocalPost,
  hasPostInLocale,
} from "@/lib/posts";

export const instant = false;

type PostPageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getLocalPostBySlug(locale, slug);

  if (!post) {
    return {};
  }

  const t = await getTranslations("Posts");

  const availableLocales = (
    await Promise.all(
      routing.locales.map(async (candidate) =>
        (await hasPostInLocale(candidate, slug)) ? candidate : null,
      ),
    )
  ).filter(
    (candidate): candidate is (typeof routing.locales)[number] =>
      candidate !== null,
  );

  const canonicalLocale =
    availableLocales.find((candidate) => candidate === locale) ??
    routing.defaultLocale;

  const postPath = `/posts/${slug}`;

  return {
    title: post.metadata.title,
    description: post.metadata.summary ?? t("description"),
    alternates: getLocalizedAlternates(
      canonicalLocale,
      postPath,
      availableLocales,
    ),
    openGraph: {
      title: post.metadata.title,
      description: post.metadata.summary ?? t("description"),
      url: `/${locale}${postPath}`,
    },
  };
}

export async function generateStaticParams() {
  return (
    await Promise.all(
      routing.locales.map(async (locale) =>
        (await getLocalPosts(locale)).map((post) => ({
          locale,
          slug: post.slug,
        })),
      ),
    )
  ).flat();
}

export default async function PostPage({ params }: PostPageProps) {
  const { locale, slug } = await params;
  const post = await getLocalPostBySlug(locale, slug);

  if (!post) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div>
          <div className="h-6 w-40 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-8 h-10 w-3/4 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-6 h-4 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
        </div>
      }
    >
      <PostContent post={post} />
    </Suspense>
  );
}

async function PostContent({ post }: { post: LocalPost }) {
  const t = await getTranslations("Posts");
  const { metadata, content } = post;

  return (
    <article>
      <Link
        href="/posts"
        className="inline-flex items-center gap-2 text-sm text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        <span aria-hidden="true">←</span>
        {t("title")}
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
