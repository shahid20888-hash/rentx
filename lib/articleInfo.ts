import fs from "node:fs";
import path from "node:path";
import { getPhoto } from "./photos";

/** Reading time from the MDX source (prose words / 230 wpm), computed at build time. */
export function readingMinutes(kind: "insights" | "guides", slug: string): number {
  try {
    const src = fs.readFileSync(path.join(process.cwd(), "content", kind, `${slug}.mdx`), "utf8");
    const prose = src.replace(/<[A-Z][\s\S]*?\/>/g, " ").replace(/<[^>]+>/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
    const words = prose.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 230));
  } catch {
    return 5;
  }
}

export const insightCover = (slug: string) => getPhoto(`cover-${slug}`);
export const guideCover = (slug: string) => getPhoto(`cover-guide-${slug}`);

export const TOPIC_LABEL: Record<string, string> = {
  prices: "Prices & incomes",
  housing: "Renting & buying",
  moving: "Planning a move",
  help: "Getting help"
};
