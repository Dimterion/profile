import { XMLParser } from "fast-xml-parser";
import fs from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";
import { routing } from "@/i18n/routing";

export type LocalPostMetadata = {
  slug: string;
  title: string;
  summary?: string;
  publishedAt?: string;
  image?: string;
  tags?: string[];
  draft?: boolean;
};

export type LocalPost = {
  metadata: LocalPostMetadata;
  content: string;
};

const postsDirectory = path.join(process.cwd(), "content", "posts");
const defaultLocale = "en";

function resolveLocale(locale: string): string {
  return routing.locales.includes(
    locale as (typeof routing.locales)[number],
  )
    ? locale
    : defaultLocale;
}

async function readPostFile(
  locale: string,
  slug: string,
): Promise<LocalPost | null> {
  const filePath = path.join(postsDirectory, locale, `${slug}.md`);

  try {
    const fileContent = await fs.readFile(filePath, "utf8");
    const post = parsePostFile(slug, fileContent);

    if (!post) {
      return null;
    }

    if (!isPublished(post.metadata)) {
      return null;
    }

    return post;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;

    if (locale !== defaultLocale && code === "ENOENT") {
      return readPostFile(defaultLocale, slug);
    }

    return null;
  }
}

const frontMatterPattern = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!isoDatePattern.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function isValidSlug(slug: string) {
  return /^[a-z0-9-]+$/.test(slug);
}

function isPublished(
  metadata: LocalPostMetadata,
  includeDrafts = false,
): boolean {
  if (metadata.publishedAt && !isValidIsoDate(metadata.publishedAt)) {
    console.warn(
      `Post "${metadata.slug}" has an invalid publishedAt date: "${metadata.publishedAt}". Expected YYYY-MM-DD.`,
    );

    return false;
  }

  if (metadata.draft && !includeDrafts) {
    return false;
  }

  if (!metadata.publishedAt) {
    return true;
  }

  const publishedTime = Date.parse(`${metadata.publishedAt}T00:00:00Z`);

  return publishedTime <= Date.now();
}

function parsePostFile(slug: string, fileContent: string): LocalPost | null {
  const frontMatterMatch = fileContent.match(frontMatterPattern);

  if (!frontMatterMatch) {
    console.warn(
      `Post "${slug}" is missing front matter. Expected a YAML block between --- markers.`,
    );

    return null;
  }

  let data: Record<string, unknown>;

  try {
    data = parse(frontMatterMatch[1]) as Record<string, unknown>;
  } catch {
    console.warn(`Post "${slug}" has invalid YAML front matter.`);

    return null;
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    console.warn(`Post "${slug}" has empty or invalid front matter.`);

    return null;
  }

  const content = fileContent.slice(frontMatterMatch[0].length);
  const title = typeof data.title === "string" ? data.title : slug;

  return {
    metadata: {
      slug,
      title,
      summary: typeof data.summary === "string" ? data.summary : undefined,
      publishedAt:
        typeof data.publishedAt === "string" ? data.publishedAt : undefined,
      image: typeof data.image === "string" ? data.image : undefined,
      tags: Array.isArray(data.tags)
        ? data.tags.filter((tag): tag is string => typeof tag === "string")
        : undefined,
      draft: data.draft === true,
    },
    content,
  };
}

export async function getLocalPosts(
  locale: string,
): Promise<LocalPostMetadata[]> {
  "use cache";

  const activeLocale = resolveLocale(locale);
  const fileNames = await fs.readdir(
    path.join(postsDirectory, defaultLocale),
  );

  const posts = await Promise.all(
    fileNames
      .filter((fileName) => fileName.endsWith(".md"))
      .map(async (fileName) => {
        const slug = fileName.replace(/\.md$/, "");

        if (!isValidSlug(slug)) {
          console.warn(
            `Skipping post file "${fileName}": slug must contain only lowercase letters, numbers, and hyphens.`,
          );

          return null;
        }

        const post = await getLocalPostBySlug(activeLocale, slug);

        if (!post) {
          return null;
        }

        return post.metadata;
      }),
  );

  return posts
    .filter((post): post is LocalPostMetadata => post !== null)
    .sort((a, b) => {
      const firstDate = a.publishedAt ?? "";
      const secondDate = b.publishedAt ?? "";

      return secondDate.localeCompare(firstDate);
    });
}

export async function getLocalPostBySlug(
  locale: string,
  slug: string,
): Promise<LocalPost | null> {
  "use cache";

  if (!isValidSlug(slug)) {
    return null;
  }

  return readPostFile(resolveLocale(locale), slug);
}

export type MediumPost = {
  title: string;
  link: string;
  publishedAt: string;
  categories: string[];
};

const MEDIUM_FEED_URL = "https://medium.com/feed/@Dimterion";
const MAX_POSTS = 3;

export async function getLatestMediumPosts(): Promise<MediumPost[]> {
  try {
    const response = await fetch(MEDIUM_FEED_URL, {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml",
      },
      next: {
        revalidate: 3600,
      },
    });

    if (!response.ok) {
      throw new Error(`Medium RSS request failed: ${response.status}`);
    }

    const xml = await response.text();
    const parser = new XMLParser({
      ignoreAttributes: false,
      trimValues: true,
    });

    const feed = parser.parse(xml);
    const items = feed?.rss?.channel?.item;

    if (!Array.isArray(items)) {
      return [];
    }

    return items.slice(0, MAX_POSTS).map((item) => {
      const categories = item.category
        ? Array.isArray(item.category)
          ? item.category
          : [item.category]
        : [];

      return {
        title: item.title ?? "",
        link: item.link ?? "",
        publishedAt: item.pubDate ?? "",
        categories: categories
          .map((category: string | { "#text": string }) =>
            typeof category === "string" ? category : category["#text"],
          )
          .filter(Boolean),
      };
    });
  } catch (error) {
    console.error("Unable to load Medium posts:", error);
    return [];
  }
}
