import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getLocalPosts, getLocalPostBySlug } from "@/lib/posts";
import { routing } from "@/i18n/routing";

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

  return {
    title: post.metadata.title,
    description: post.metadata.summary ?? t("description"),
  };
}

export async function generateStaticParams() {
  const posts = await getLocalPosts("en");

  return routing.locales.flatMap((locale) =>
    posts.map((post) => ({
      locale,
      slug: post.slug,
    })),
  );
}

export default function PostPage({ params }: PostPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-6 py-16">
          <div className="h-6 w-40 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-8 h-10 w-3/4 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-6 h-4 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
        </div>
      }
    >
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }: PostPageProps) {
  const { locale, slug } = await params;
  const post = await getLocalPostBySlug(locale, slug);

  if (!post) {
    notFound();
  }

  const t = await getTranslations("Posts");
  const { metadata, content } = post;

  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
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
