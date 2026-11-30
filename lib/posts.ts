import { XMLParser } from "fast-xml-parser";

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
