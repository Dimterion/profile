import { describe, expect, it } from "vitest";
import { parseMediumFeed } from "../lib/posts";

describe("parseMediumFeed", () => {
  it("parses a feed containing one item", () => {
    const xml = `
      <rss><channel>
        <item>
          <title>One post</title>
          <link>https://medium.example/one</link>
          <pubDate>Mon, 01 Dec 2025 12:00:00 GMT</pubDate>
          <category>TypeScript</category>
        </item>
      </channel></rss>
    `;

    expect(parseMediumFeed(xml)).toEqual([
      {
        title: "One post",
        link: "https://medium.example/one",
        publishedAt: "Mon, 01 Dec 2025 12:00:00 GMT",
        categories: ["TypeScript"],
      },
    ]);
  });

  it("returns an empty list for an empty feed", () => {
    expect(parseMediumFeed("<rss><channel /></rss>")).toEqual([]);
  });
});
