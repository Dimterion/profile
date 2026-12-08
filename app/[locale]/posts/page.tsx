import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getAllPosts } from "@/lib/posts";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Posts");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function PostsPage() {
  const t = await getTranslations("Posts");
  const posts = await getAllPosts();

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

      <div className="grid gap-6">
        {posts.map((post) => (
          <article
            key={post.url}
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

            {post.tags.length > 0 ? (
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

            {post.type === "local" ? (
              <Link
                href={post.url}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-neutral-900 transition-colors hover:text-neutral-600 dark:text-neutral-100 dark:hover:text-neutral-400"
              >
                {t("readPost")}
                <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <a
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-neutral-900 transition-colors hover:text-neutral-600 dark:text-neutral-100 dark:hover:text-neutral-400"
              >
                {t("readOnMedium")}
                <span aria-hidden="true">→</span>
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
