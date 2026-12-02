import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { getCurrentDate } from "@/lib/current-date";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = await getCurrentDate();
  const baseUrl = "https://dimterion.com";

  const projectUrls = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,
      lastModified: lastModified,
      changeFrequency: "weekly" as const,
      priority: 1,
    },
    ...projectUrls,
  ];
}
