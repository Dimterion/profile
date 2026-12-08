import { XMLParser } from "fast-xml-parser";
import fs from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";

export type MediumPost = {
  title: string;
  link: string;
  publishedAt: string;
  categories: string[];
};

export type LocalPostMetadata = {
  slug: string;
  title: string;
  summary?: string;
  publishedAt?: string;
  image?: string;
  tags?: string[];
};

export type LocalPost = {
  metadata: LocalPostMetadata;
  content: string;
};

export type PostListItem =
  | {
      type: "local";
      slug: string;
      title: string;
      summary?: string;
      publishedAt?: string;
      tags: string[];
      url: string;
    }
  | {
      type: "medium";
      slug?: undefined;
      title: string;
      summary?: undefined;
      publishedAt: string;
      tags: string[];
      url: string;
    };

const postsDirectory = path.join(process.cwd(), "content", "posts");
const frontMatterPattern = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

function isValidSlug(slug: string) {
  return /^[a-z0-9-]+$/.test(slug);
}

function parsePostFile(
  slug: string,
  fileContent: string,
): LocalPost | null {
  const frontMatterMatch = fileContent.match(frontMatterPattern);

  if (!frontMatterMatch) {
    return null;
  }

  let data: Record<string, unknown>;

  try {
    data = parse(frontMatterMatch[1]) as Record<string, unknown>;
  } catch {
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
    },
    content,
  };
}

export async function getLocalPosts(): Promise<LocalPostMetadata[]> {
  "use cache";

  const fileNames = await fs.readdir(postsDirectory);

  const posts = await Promise.all(
    fileNames
      .filter((fileName) => fileName.endsWith(".md"))
      .map(async (fileName) => {
        const slug = fileName.replace(/\.md$/, "");
        const post = await getLocalPostBySlug(slug);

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
  slug: string,
): Promise<LocalPost | null> {
  "use cache";

  if (!isValidSlug(slug)) {
    return null;
  }

  try {
    const filePath = path.join(postsDirectory, `${slug}.md`);
    const fileContent = await fs.readFile(filePath, "utf8");

    return parsePostFile(slug, fileContent);
  } catch {
    return null;
  }
}

export async function getAllPosts(): Promise<PostListItem[]> {
  const [mediumPosts, localPosts] = await Promise.all([
    getLatestMediumPosts(),
    getLocalPosts(),
  ]);

  const mediumItems: PostListItem[] = mediumPosts.map((post) => ({
    type: "medium",
    title: post.title,
    publishedAt: post.publishedAt,
    tags: post.categories,
    url: post.link,
  }));

  const localItems: PostListItem[] = localPosts.map((post) => ({
    type: "local",
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    publishedAt: post.publishedAt,
    tags: post.tags ?? [],
    url: `/posts/${post.slug}`,
  }));

  return [...localItems, ...mediumItems].sort((a, b) => {
    const firstDate = a.publishedAt ?? "";
    const secondDate = b.publishedAt ?? "";

    return secondDate.localeCompare(firstDate);
  });
}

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
