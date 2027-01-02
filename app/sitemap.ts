import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getCurrentDate } from "@/lib/current-date";
import { getProjects } from "@/lib/projects";
import { getStories } from "@/lib/stories";
import { getLocalPosts } from "@/lib/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = getCurrentDate();
  const baseUrl = "https://dimterion.com";

  const staticPaths = ["", "/projects", "/posts", "/stories"];

  const staticUrls = routing.locales.flatMap((locale) =>
    staticPaths.map((path) => ({
      url: `${baseUrl}/${locale}${path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    })),
  );

  const localizedProjects = await Promise.all(
    routing.locales.map(async (locale) => ({
      locale,
      projects: await getProjects(locale),
    })),
  );

  const projectUrls = localizedProjects.flatMap(({ locale, projects }) =>
    projects.map((project) => ({
      url: `${baseUrl}/${locale}/projects/${project.slug}`,
      lastModified: project.publishedAt
        ? new Date(project.publishedAt)
        : lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  );

  const localizedStories = await Promise.all(
    routing.locales.map(async (locale) => ({
      locale,
      stories: await getStories(locale),
    })),
  );

  const storyUrls = localizedStories.flatMap(({ locale, stories }) =>
    stories.map((story) => ({
      url: `${baseUrl}/${locale}/stories/${story.slug}`,
      lastModified: story.publishedAt
        ? new Date(story.publishedAt)
        : lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  );

  const localizedPosts = await Promise.all(
    routing.locales.map(async (locale) => ({
      locale,
      posts: await getLocalPosts(locale),
    })),
  );

  const postUrls = localizedPosts.flatMap(({ locale, posts }) =>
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
