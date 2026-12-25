import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { getMarkdownSlugs, readLocalizedMarkdown } from "../lib/content-files";

const tempDirectories: string[] = [];

async function createTempDirectory() {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "profile-test-"));
  tempDirectories.push(directory);
  return directory;
}

afterEach(async () => {
  await Promise.all(
    tempDirectories
      .splice(0)
      .map((directory) => fs.rm(directory, { recursive: true, force: true })),
  );
});

describe("localized Markdown files", () => {
  it("finds and de-duplicates Markdown slugs across locales", async () => {
    const directory = await createTempDirectory();

    await fs.mkdir(path.join(directory, "en"));
    await fs.mkdir(path.join(directory, "fr"));
    await fs.writeFile(path.join(directory, "en", "same.md"), "English");
    await fs.writeFile(path.join(directory, "fr", "same.md"), "French");
    await fs.writeFile(path.join(directory, "fr", "fr-only.md"), "French");
    await fs.writeFile(path.join(directory, "fr", "ignore.txt"), "Ignore");

    await expect(getMarkdownSlugs(directory)).resolves.toEqual([
      "fr-only",
      "same",
    ]);
  });

  it("uses the requested locale when its file exists", async () => {
    const directory = await createTempDirectory();

    await fs.mkdir(path.join(directory, "en"));
    await fs.mkdir(path.join(directory, "fr"));
    await fs.writeFile(path.join(directory, "en", "hello.md"), "Hello");
    await fs.writeFile(path.join(directory, "fr", "hello.md"), "Bonjour");

    await expect(
      readLocalizedMarkdown(directory, "fr", "hello", "en"),
    ).resolves.toBe("Bonjour");
  });

  it("falls back to English only when the localized file is missing", async () => {
    const directory = await createTempDirectory();

    await fs.mkdir(path.join(directory, "en"));
    await fs.mkdir(path.join(directory, "fr"));
    await fs.writeFile(path.join(directory, "en", "hello.md"), "Hello");

    await expect(
      readLocalizedMarkdown(directory, "fr", "hello", "en"),
    ).resolves.toBe("Hello");
  });

  it("does not hide a missing default-language file", async () => {
    const directory = await createTempDirectory();
    await fs.mkdir(path.join(directory, "fr"));

    await expect(
      readLocalizedMarkdown(directory, "fr", "missing", "en"),
    ).rejects.toMatchObject({ code: "ENOENT" });
  });
});
