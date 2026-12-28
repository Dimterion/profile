import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const tempDirectories: string[] = [];

async function createContentRoot() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "profile-publication-"));
  tempDirectories.push(root);
  return root;
}

async function writePublicationFixtures(
  root: string,
  collection: "posts" | "stories",
) {
  const directory = path.join(root, "content", collection, "en");
  await fs.mkdir(directory, { recursive: true });

  const fixtures = [
    { slug: "published-entry", date: "2020-01-01", draft: false },
    { slug: "draft-entry", date: "2020-01-01", draft: true },
    { slug: "future-entry", date: "2027-01-01", draft: false },
  ];

  await Promise.all(
    fixtures.map(({ slug, date, draft }) =>
      fs.writeFile(
        path.join(directory, `${slug}.md`),
        `---
title: ${slug}
publishedAt: "${date}"
draft: ${draft}
---
Fixture content.
`,
      ),
    ),
  );
}

afterEach(async () => {
  vi.useRealTimers();

  await Promise.all(
    tempDirectories
      .splice(0)
      .map((directory) => fs.rm(directory, { recursive: true, force: true })),
  );
});

describe("published content listings", () => {
  it("excludes drafts and future posts from listings and slug lookup", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-27T12:00:00Z"));

    const root = await createContentRoot();
    await writePublicationFixtures(root, "posts");

    const cwd = vi.spyOn(process, "cwd").mockReturnValue(root);
    vi.resetModules();

    try {
      const { getLocalPosts, getLocalPostBySlug } =
        await import("../lib/posts");

      const posts = await getLocalPosts("en");

      expect(posts.map((post) => post.slug)).toEqual(["published-entry"]);
      await expect(getLocalPostBySlug("en", "draft-entry")).resolves.toBeNull();
      await expect(
        getLocalPostBySlug("en", "future-entry"),
      ).resolves.toBeNull();
    } finally {
      cwd.mockRestore();
    }
  });

  it("excludes drafts and future stories from listings and slug lookup", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-27T12:00:00Z"));

    const root = await createContentRoot();
    await writePublicationFixtures(root, "stories");

    const cwd = vi.spyOn(process, "cwd").mockReturnValue(root);
    vi.resetModules();

    try {
      const { getStories, getStoryBySlug } = await import("../lib/stories");

      const stories = await getStories("en");

      expect(stories.map((story) => story.slug)).toEqual(["published-entry"]);
      await expect(getStoryBySlug("en", "draft-entry")).resolves.toBeNull();
      await expect(getStoryBySlug("en", "future-entry")).resolves.toBeNull();
    } finally {
      cwd.mockRestore();
    }
  });

  it("excludes drafts and future projects from listings and slug lookup", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-27T12:00:00Z"));

    const root = await createContentRoot();
    const directory = path.join(root, "content", "projects", "en");
    await fs.mkdir(directory, { recursive: true });

    const fixtures = [
      { slug: "published-project", date: "2020-01-01", draft: false },
      { slug: "draft-project", date: "2020-01-01", draft: true },
      { slug: "future-project", date: "2027-01-01", draft: false },
    ];

    await Promise.all(
      fixtures.map(({ slug, date, draft }) =>
        fs.writeFile(
          path.join(directory, `${slug}.md`),
          `---
            title: ${slug}
            summary: Summary for ${slug}
            role: Frontend development
            year: "2026"
            publishedAt: "${date}"
            draft: ${draft}
            technologies:
              - React
            features:
              - Accessible interface
            ---
            Project content.
            `,
        ),
      ),
    );

    const cwd = vi.spyOn(process, "cwd").mockReturnValue(root);
    vi.resetModules();

    try {
      const { getProjects, getProjectBySlug } = await import("../lib/projects");

      const projects = await getProjects("en");

      expect(projects.map((project) => project.slug)).toEqual([
        "published-project",
      ]);
      await expect(
        getProjectBySlug("en", "draft-project"),
      ).resolves.toBeUndefined();
      await expect(
        getProjectBySlug("en", "future-project"),
      ).resolves.toBeUndefined();
    } finally {
      cwd.mockRestore();
    }
  });
});
