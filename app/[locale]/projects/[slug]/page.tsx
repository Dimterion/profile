import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetails } from "./project-details";
import { projects } from "@/lib/projects";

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

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <Suspense fallback={null}>
      <ProjectDetails project={project} />
    </Suspense>
  );
}
