import fs from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";

const storiesDirectory = path.join(process.cwd(), "content", "stories");

const frontMatterPattern = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export type StoryMetadata = {
  slug: string;
  title: string;
  summary?: string;
  publishedAt?: string;
  image?: string;
  tags?: string[];
  draft?: boolean;
};

export type Story = {
  metadata: StoryMetadata;
  content: string;
};

function isValidSlug(slug: string) {
  return /^[a-z0-9-]+$/.test(slug);
}

function isPublished(metadata: StoryMetadata, includeDrafts = false): boolean {
  if (metadata.draft && !includeDrafts) {
    return false;
  }

  if (!metadata.publishedAt) {
    return true;
  }

  const publishedTime = Date.parse(metadata.publishedAt);

  if (Number.isNaN(publishedTime)) {
    console.warn(
      `Story "${metadata.slug}" has an invalid publishedAt date: "${metadata.publishedAt}"`,
    );

    return false;
  }

  return publishedTime <= Date.now();
}

function parseStoryFile(slug: string, fileContent: string): Story | null {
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
      draft: data.draft === true,
    },
    content,
  };
}

export async function getStories(): Promise<StoryMetadata[]> {
  "use cache";

  const fileNames = await fs.readdir(storiesDirectory);

  const stories = await Promise.all(
    fileNames
      .filter((fileName) => fileName.endsWith(".md"))
      .map(async (fileName) => {
        const slug = fileName.replace(/\.md$/, "");
        const story = await getStoryBySlug(slug);

        if (!story) {
          return null;
        }

        return story.metadata;
      }),
  );

  return stories
    .filter((story): story is StoryMetadata => story !== null)
    .sort((a, b) => {
      const firstDate = a.publishedAt ?? "";
      const secondDate = b.publishedAt ?? "";

      return secondDate.localeCompare(firstDate);
    });
}

export async function getStoryBySlug(slug: string): Promise<Story | null> {
  "use cache";

  if (!isValidSlug(slug)) {
    return null;
  }

  try {
    const filePath = path.join(storiesDirectory, `${slug}.md`);
    const fileContent = await fs.readFile(filePath, "utf8");
    const story = parseStoryFile(slug, fileContent);

    if (!story) {
      return null;
    }

    if (!isPublished(story.metadata)) {
      return null;
    }

    return story;
  } catch {
    return null;
  }
}
