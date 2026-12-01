import photos from "./generated/photos.json";
import credits from "../data/image-credits.json";

/**
 * Photo manifest written by scripts/fetch-photos.mjs. Every photo has a credit entry in
 * data/image-credits.json (author, licence, source), shown on the photo and on /image-credits/.
 */
export type PhotoEntry = {
  widths: number[];
  width: number;
  height: number;
  blur: string;
  alt: string;
  credit: string;
};

export type Credit = {
  source: string;
  title: string;
  author: string;
  authorUrl?: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  changes?: string;
  usedOn?: string[];
};

const PHOTOS = photos as Record<string, PhotoEntry>;
const CREDITS = credits as Record<string, Credit>;

export type Photo = PhotoEntry & { id: string; src: string; srcSet: string; credit: string; creditInfo: Credit | null };

export function getPhoto(id: string | undefined | null): Photo | null {
  if (!id) return null;
  const p = PHOTOS[id];
  if (!p) return null;
  const srcSet = p.widths.map((w) => `/images/photos/${id}-${w}.webp ${w}w`).join(", ");
  const mid = p.widths.includes(800) ? 800 : p.widths[p.widths.length - 1];
  return { ...p, id, src: `/images/photos/${id}-${mid}.webp`, srcSet, creditInfo: CREDITS[p.credit] ?? null };
}

export const cityHero = (slug: string) => getPhoto(`city-${slug}-hero`);
export const cityGallery = (slug: string) => [getPhoto(`city-${slug}-g1`), getPhoto(`city-${slug}-g2`)].filter((p): p is Photo => Boolean(p));
export const stateHero = (slug: string) => getPhoto(`state-${slug}-hero`);
export const lifestyle = (key: string) => getPhoto(`life-${key}`);

export function allCredits(): { id: string; credit: Credit }[] {
  return Object.entries(CREDITS)
    .filter(([id]) => PHOTOS[id])
    .map(([id, credit]) => ({ id, credit }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** One-line credit, e.g. "Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons". */
export function creditLine(c: Credit): string {
  const via = c.source === "Pexels" ? "on Pexels" : `via ${c.source}`;
  return `Photo: ${c.author}, ${c.license} ${via}`;
}
