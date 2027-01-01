import path from "node:path";
import { parse } from "yaml";
import { routing } from "@/i18n/routing";
import {
  getMarkdownSlugs,
  hasLocalizedMarkdown,
  readLocalizedMarkdown,
} from "./content-files";

const storiesDirectory = path.join(process.cwd(), "content", "stories");
const defaultLocale = "en";

function resolveLocale(locale: string): string {
  return routing.locales.includes(locale as (typeof routing.locales)[number])
    ? locale
    : defaultLocale;
}

async function readStoryFile(
  locale: string,
  slug: string,
): Promise<Story | null> {
  try {
    const fileContent = await readLocalizedMarkdown(
      storiesDirectory,
      locale,
      slug,
      defaultLocale,
    );
    const story = parseStoryFile(slug, fileContent);

    if (!story) {
      return null;
    }

    if (!isPublished(story.metadata)) {
      return null;
    }

    return story;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;

    if (locale !== defaultLocale && code === "ENOENT") {
      return readStoryFile(defaultLocale, slug);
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
  if (metadata.publishedAt && !isValidIsoDate(metadata.publishedAt)) {
    console.warn(
      `Story "${metadata.slug}" has an invalid publishedAt date: "${metadata.publishedAt}". Expected YYYY-MM-DD.`,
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

function parseStoryFile(slug: string, fileContent: string): Story | null {
  const frontMatterMatch = fileContent.match(frontMatterPattern);

  if (!frontMatterMatch) {
    console.warn(
      `Story "${slug}" is missing front matter. Expected a YAML block between --- markers.`,
    );

    return null;
  }

  let data: Record<string, unknown>;

  try {
    data = parse(frontMatterMatch[1]) as Record<string, unknown>;
  } catch {
    console.warn(`Story "${slug}" has invalid YAML front matter.`);

    return null;
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    console.warn(`Story "${slug}" has empty or invalid front matter.`);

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

export async function getStories(locale: string): Promise<StoryMetadata[]> {
  "use cache";

  const activeLocale = resolveLocale(locale);
  const slugs = await getMarkdownSlugs(storiesDirectory);

  const stories = await Promise.all(
    slugs.map(async (slug) => {
      const story = await getStoryBySlug(activeLocale, slug);
      return story?.metadata ?? null;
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

export async function getStoryBySlug(
  locale: string,
  slug: string,
): Promise<Story | null> {
  "use cache";

  if (!isValidSlug(slug)) {
    return null;
  }

  return readStoryFile(resolveLocale(locale), slug);
}

export async function hasStoryInLocale(
  locale: string,
  slug: string,
): Promise<boolean> {
  if (!isValidSlug(slug)) {
    return false;
  }

  return hasLocalizedMarkdown(storiesDirectory, locale, slug);
}
