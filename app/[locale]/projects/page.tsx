import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ProjectCard } from "@/components/ProjectCard";
import { getProjects } from "@/lib/projects";
import { getLocalizedAlternates } from "@/i18n/metadata";

type ProjectsPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProjectsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("Projects");
  const title = t("title");
  const description = t("description");

  return {
    title,
    description,
    alternates: getLocalizedAlternates(locale, "/projects"),
    openGraph: {
      title,
      description,
      url: `/${locale}/projects`,
    },
  };
}

export default function ProjectsPage({ params }: ProjectsPageProps) {
  return (
    <section>
      <ProjectsHeader />

      <Suspense fallback={<ProjectsListSkeleton />}>
        <ProjectsList params={params} />
      </Suspense>
    </section>
  );
}

async function ProjectsHeader() {
  const t = await getTranslations("Projects");

  return (
    <>
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        <span aria-hidden="true">←</span>
        {t("backToHome")}
      </Link>

      <header className="mt-8">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          {t("title")}
        </h1>

        <p className="mt-4 max-w-prose text-neutral-600 dark:text-neutral-400">
          {t("description")}
        </p>
      </header>
    </>
  );
}

function ProjectsListSkeleton() {
  return (
    <div className="mt-12 grid gap-6">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="rounded-lg border border-neutral-200 p-6 dark:border-neutral-800"
        >
          <div className="h-6 w-2/3 rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-3 h-4 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="mt-2 h-4 w-4/5 rounded bg-neutral-200 dark:bg-neutral-800" />
        </div>
      ))}
    </div>
  );
}

async function ProjectsList({ params }: ProjectsPageProps) {
  const { locale } = await params;
  const projects = await getProjects(locale);

  return (
    <div className="mt-12 grid gap-6">
      {projects.map((project) => (
        <ProjectCard key={project.slug} project={project} />
      ))}
    </div>
  );
}
