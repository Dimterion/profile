import { useTranslations } from "next-intl";
import { PostDate } from "@/components/PostDate";
import type { MediumPost } from "@/lib/posts";

type PostCardProps = {
  post: MediumPost;
};

export function PostCard({ post }: PostCardProps) {
  const t = useTranslations("HomePage.posts");

  return (
    <article className="rounded-lg border border-neutral-200 bg-neutral-50 p-6 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700">
      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        <PostDate publishedAt={post.publishedAt} />
      </p>

      <h3 className="mt-2 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        <a
          href={post.link}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-neutral-600 dark:hover:text-neutral-300"
        >
          {post.title}
        </a>
      </h3>

      {post.categories.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {post.categories.slice(0, 3).map((category) => (
            <li
              key={category}
              className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400"
            >
              {category}
            </li>
          ))}
        </ul>
      ) : null}

      <a
        href={post.link}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-block text-sm font-medium text-neutral-900 underline-offset-4 hover:underline dark:text-neutral-100 dark:hover:text-neutral-300"
      >
        {t("readMore")}
      </a>
    </article>
  );
}
