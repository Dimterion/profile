import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { getCurrentDate } from "@/lib/current-date";
import { getStories } from "@/lib/stories";
import { getLocalPosts } from "@/lib/posts";
import { routing } from "@/i18n/routing";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = await getCurrentDate();
  const baseUrl = "https://dimterion.com";

  const stories = await getStories("en");
  const posts = await getLocalPosts("en");

  const staticPaths = ["", "/projects"];

  const staticUrls = routing.locales.flatMap((locale) =>
    staticPaths.map((path) => ({
      url: `${baseUrl}/${locale}${path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    })),
  );

  const projectUrls = routing.locales.flatMap((locale) =>
    projects.map((project) => ({
      url: `${baseUrl}/${locale}/projects/${project.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  );

  const storyUrls = routing.locales.flatMap((locale) =>
    stories.map((story) => ({
      url: `${baseUrl}/${locale}/stories/${story.slug}`,
      lastModified: story.publishedAt
        ? new Date(story.publishedAt)
        : lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  );

  const postUrls = routing.locales.flatMap((locale) =>
    posts.map((post) => ({
      url: `${baseUrl}/${locale}/posts/${post.slug}`,
      lastModified: post.publishedAt
        ? new Date(post.publishedAt)
        : lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  );

  return [...staticUrls, ...projectUrls, ...storyUrls, ...postUrls];
}
