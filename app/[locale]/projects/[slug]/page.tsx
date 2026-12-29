import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetails } from "./project-details";
import { getProjectBySlug, getProjects } from "@/lib/projects";
import { getLocalizedAlternates } from "@/i18n/metadata";
import { routing } from "@/i18n/routing";

export const instant = false;

type ProjectPageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export async function generateStaticParams() {
  return (
    await Promise.all(
      routing.locales.map(async (locale) =>
        (await getProjects(locale)).map((project) => ({
          locale,
          slug: project.slug,
        })),
      ),
    )
  ).flat();
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(locale, slug);

  if (!project) {
    notFound();
  }

  const projectPath = `/projects/${project.slug}`;

  return {
    title: project.title,
    description: project.summary,
    alternates: getLocalizedAlternates(locale, projectPath),
    openGraph: {
      title: project.title,
      description: project.summary,
      url: `/${locale}${projectPath}`,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(locale, slug);

  if (!project) {
    notFound();
  }

  return (
    <Suspense fallback={null}>
      <ProjectDetails project={project} />
    </Suspense>
  );
}
