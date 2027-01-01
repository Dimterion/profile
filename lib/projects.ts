import path from "node:path";
import { parse } from "yaml";
import { routing } from "@/i18n/routing";
import {
  getMarkdownSlugs,
  hasLocalizedMarkdown,
  readLocalizedMarkdown,
} from "./content-files";

export type Project = {
  slug: string;
  title: string;
  summary: string;
  content: string;
  role: string;
  year: string;
  technologies: string[];
  features: string[];
  imageUrl?: string;
  imageAlt?: string;
  liveUrl?: string;
  repositoryUrl?: string;
  publishedAt?: string;
  draft?: boolean;
};

const projectsDirectory = path.join(process.cwd(), "content", "projects");
const defaultLocale = "en";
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

function isPublished(project: Project): boolean {
  if (project.publishedAt && !isValidIsoDate(project.publishedAt)) {
    console.warn(
      `Project "${project.slug}" has an invalid publishedAt date: "${project.publishedAt}". Expected YYYY-MM-DD.`,
    );

    return false;
  }

  if (project.draft) {
    return false;
  }

  if (!project.publishedAt) {
    return true;
  }

  return Date.parse(`${project.publishedAt}T00:00:00Z`) <= Date.now();
}

function resolveLocale(locale: string): string {
  return routing.locales.includes(locale as (typeof routing.locales)[number])
    ? locale
    : defaultLocale;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function parseProjectFile(slug: string, fileContent: string): Project | null {
  const match = fileContent.match(frontMatterPattern);

  if (!match) {
    console.warn(`Project "${slug}" is missing YAML frontmatter.`);
    return null;
  }

  let data: unknown;

  try {
    data = parse(match[1]);
  } catch {
    console.warn(`Project "${slug}" has invalid YAML frontmatter.`);
    return null;
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    console.warn(`Project "${slug}" has empty or invalid frontmatter.`);
    return null;
  }

  const fields = data as Record<string, unknown>;

  if (
    typeof fields.title !== "string" ||
    typeof fields.summary !== "string" ||
    typeof fields.role !== "string" ||
    typeof fields.year !== "string" ||
    !isStringArray(fields.technologies) ||
    !isStringArray(fields.features)
  ) {
    console.warn(`Project "${slug}" is missing required frontmatter fields.`);
    return null;
  }

  const publishedAt =
    typeof fields.publishedAt === "string" ? fields.publishedAt : undefined;
  const draft = fields.draft === true;

  return {
    slug,
    title: fields.title,
    summary: fields.summary,
    role: fields.role,
    year: fields.year,
    technologies: fields.technologies,
    features: fields.features,
    imageUrl: optionalString(fields.imageUrl),
    imageAlt: optionalString(fields.imageAlt),
    liveUrl: optionalString(fields.liveUrl),
    repositoryUrl: optionalString(fields.repositoryUrl),
    content: fileContent.slice(match[0].length),
    publishedAt,
    draft,
  };
}

async function readProjectFile(
  locale: string,
  slug: string,
): Promise<Project | undefined> {
  try {
    const fileContent = await readLocalizedMarkdown(
      projectsDirectory,
      locale,
      slug,
      defaultLocale,
    );

    const project = parseProjectFile(slug, fileContent);

    if (!project || !isPublished(project)) {
      return undefined;
    }

    // Omit publishedAt if no publication date is needed.
    // Format
    // draft: true
    // publishedAt: "2027-01-01"

    return project;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return undefined;
    }

    throw error;
  }
}

export async function getProjects(locale: string): Promise<Project[]> {
  "use cache";

  const activeLocale = resolveLocale(locale);
  const slugs = await getMarkdownSlugs(projectsDirectory);
  const projects = await Promise.all(
    slugs.map((slug) => readProjectFile(activeLocale, slug)),
  );

  return projects.filter(
    (project): project is Project => project !== undefined,
  );
}

export async function getProjectBySlug(
  locale: string,
  slug: string,
): Promise<Project | undefined> {
  "use cache";

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return undefined;
  }

  return readProjectFile(resolveLocale(locale), slug);
}

export async function hasProjectInLocale(
  locale: string,
  slug: string,
): Promise<boolean> {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return false;
  }

  return hasLocalizedMarkdown(projectsDirectory, locale, slug);
}

export async function getLatestProjects(
  locale: string,
  limit = 3,
): Promise<Project[]> {
  const projects = await getProjects(locale);

  return [...projects]
    .sort((a, b) => b.year.localeCompare(a.year))
    .slice(0, limit);
}
