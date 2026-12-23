import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getLocalPosts } from "@/lib/posts";
import { getLocalizedAlternates } from "@/i18n/metadata";

type PostsPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({
  params,
}: PostsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Posts" });
  const title = t("title");
  const description = t("description");

  return {
    title,
    description,
    alternates: getLocalizedAlternates(locale, "/posts"),
    openGraph: {
      title,
      description,
      url: `/${locale}/posts`,
    },
  };
}

export default function PostsPage({ params }: PostsPageProps) {
  return (
    <section>
      <PostsHeader />

      <Suspense fallback={<PostsListSkeleton />}>
        <PostsList params={params} />
      </Suspense>
    </section>
  );
}

async function PostsHeader() {
  const t = await getTranslations("Posts");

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

function PostsListSkeleton() {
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

async function PostsList({ params }: PostsPageProps) {
  const { locale } = await params;
  const t = await getTranslations("Posts");
  const posts = await getLocalPosts(locale);

  if (posts.length === 0) {
    return (
      <p className="text-neutral-600 dark:text-neutral-400">{t("empty")}</p>
    );
  }

  return (
    <div className="grid gap-6">
      {posts.map((post) => (
        <article
          key={post.slug}
          className="rounded-lg border border-neutral-200 p-6 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
        >
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
            {post.title}
          </h2>

          {post.summary ? (
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
              {post.summary}
            </p>
          ) : null}

          {post.publishedAt ? (
            <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-500">
              {t("published")}: {post.publishedAt}
            </p>
          ) : null}

          {post.tags && post.tags.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          <Link
            href={`/posts/${post.slug}`}
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-neutral-900 transition-colors hover:text-neutral-600 dark:text-neutral-100 dark:hover:text-neutral-400"
          >
            {t("readPost")}
            <span aria-hidden="true">→</span>
          </Link>
        </article>
      ))}
    </div>
  );
}
