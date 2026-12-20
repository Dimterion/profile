import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetails } from "./project-details";
import { getProjectBySlug, projects } from "@/lib/projects";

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
  const canonical = `/${locale}${projectPath}`;

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical,
      languages: {
        en: `/en${projectPath}`,
        fr: `/fr${projectPath}`,
      },
    },
    openGraph: {
      title: project.title,
      description: project.summary,
      url: canonical,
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
