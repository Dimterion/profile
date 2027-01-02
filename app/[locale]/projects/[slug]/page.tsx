import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetails } from "./project-details";
import {
  getProjectBySlug,
  getProjects,
  hasProjectInLocale,
} from "@/lib/projects";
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

  const availableLocales = (
    await Promise.all(
      routing.locales.map(async (candidate) =>
        (await hasProjectInLocale(candidate, slug)) ? candidate : null,
      ),
    )
  ).filter(
    (candidate): candidate is (typeof routing.locales)[number] =>
      candidate !== null,
  );

  const canonicalLocale =
    availableLocales.find((candidate) => candidate === locale) ??
    routing.defaultLocale;

  return {
    title: project.title,
    description: project.summary,
    alternates: getLocalizedAlternates(
      canonicalLocale,
      projectPath,
      availableLocales,
    ),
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
