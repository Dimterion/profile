import { Suspense } from "react";
import { ProjectDetails } from "./project-details";

type ProjectPageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export function generateStaticParams() {
  return [
    {
      slug: "example-project",
    },
  ];
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={null}>
      <ProjectDetails params={params} />
    </Suspense>
  );
}
