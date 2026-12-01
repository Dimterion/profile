import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectDetails } from "./project-details";
import { projects } from "@/lib/projects";

type ProjectPageProps = {
  params: Promise<{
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
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return {
      title: "Project not found",
    };
  }

  return {
    title: `${project.title} | Dmitrii`,
    description: project.summary,
  };
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={<ProjectPageSkeleton />}>
      <ProjectDetails params={params} />
    </Suspense>
  );
}

function ProjectPageSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-4 w-32 rounded bg-neutral-200 dark:bg-neutral-800" />

      <div className="mt-6 space-y-3">
        <div className="h-4 w-40 rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-8 w-72 rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-4 w-full max-w-prose rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-4 w-4/5 max-w-prose rounded bg-neutral-200 dark:bg-neutral-800" />
      </div>

      <div className="mt-10 space-y-6">
        <div className="h-4 w-40 rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-24 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
      </div>
    </div>
  );
}
