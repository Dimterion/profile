import Image from "next/image";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/lib/projects";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type ProjectDetailsProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export async function ProjectDetails({ params }: ProjectDetailsProps) {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(locale, slug);
  const t = await getTranslations("ProjectPage");

  if (!project) {
    notFound();
  }

  return (
    <article>
      <Link
        href="/#projects"
        className="mb-2 inline-block text-sm font-medium text-neutral-600 underline-offset-4 transition-colors hover:text-neutral-900 hover:underline dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        ← {t("backToProjects")}
      </Link>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          {project.title}
        </h1>

        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          {project.role} · {project.year}
        </p>
      </header>

      {project.imageUrl ? (
        <div className="mt-8 overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
          <Image
            src={project.imageUrl}
            alt={project.imageAlt ?? project.title}
            width={1200}
            height={675}
            className="h-auto w-full"
            priority
          />
        </div>
      ) : null}

      <div className="prose prose-neutral dark:prose-invert mt-8 max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {project.content}
        </ReactMarkdown>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          {t("features")}
        </h2>

        <ul className="mt-4 space-y-2">
          {project.features.map((feature) => (
            <li
              key={feature}
              className="text-neutral-600 dark:text-neutral-400"
            >
              {feature}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          {t("technologies")}
        </h2>

        <ul className="mt-4 flex flex-wrap gap-2">
          {project.technologies.map((technology) => (
            <li
              key={technology}
              className="rounded-full border border-neutral-200 px-3 py-1 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400"
            >
              {technology}
            </li>
          ))}
        </ul>
      </section>

      {(project.liveUrl || project.repositoryUrl) && (
        <section className="mt-10 flex flex-wrap gap-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-500 dark:border-neutral-700 dark:text-neutral-100 dark:hover:border-neutral-500"
            >
              {t("link")}
            </a>
          )}

          {project.repositoryUrl && (
            <a
              href={project.repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-500 dark:border-neutral-700 dark:text-neutral-100 dark:hover:border-neutral-500"
            >
              {t("repo")}
            </a>
          )}
        </section>
      )}
    </article>
  );
}
