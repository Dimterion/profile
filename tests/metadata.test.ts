import { describe, expect, it } from "vitest";
import { getLocalizedAlternates } from "../i18n/metadata";

describe("getLocalizedAlternates", () => {
  it("creates the current-locale canonical URL and language URLs", () => {
    expect(
      getLocalizedAlternates("fr", "/projects/example", ["en", "fr"]),
    ).toEqual({
      canonical: "/fr/projects/example",
      languages: {
        en: "/en/projects/example",
        fr: "/fr/projects/example",
      },
    });
  });
});
