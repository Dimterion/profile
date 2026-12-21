import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetails } from "./project-details";
import { getProjectBySlug, projects } from "@/lib/projects";
import { getLocalizedAlternates } from "@/i18n/metadata";

type ProjectPageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProjectBySlug(locale, slug);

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

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={null}>
      <ProjectDetails params={params} />
    </Suspense>
  );
}
