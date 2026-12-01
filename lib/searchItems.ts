import { CITIES, STATES } from "./data";
import { cityHero, stateHero, type Photo } from "./photos";
import type { SearchItem } from "@/components/interactive/HeroSearch";

const thumb = (p: Photo | null) => (p ? `/images/photos/${p.id}-400.webp` : null);

/** Every city and state, with a 400px thumbnail, for the search boxes. Small enough to send to the browser. */
export function searchItems(): SearchItem[] {
  return [
    ...CITIES.map((c) => ({ kind: "city" as const, label: `${c.cityName}, ${c.stateCode}`, href: `/city/${c.slug}/`, level: c.metro.rpp.all, thumb: thumb(cityHero(c.slug)) })),
    ...STATES.map((s) => ({ kind: "state" as const, label: s.name, href: `/state/${s.slug}/`, level: s.rpp.all, thumb: thumb(stateHero(s.slug)) }))
  ];
}

const POPULAR = ["austin-tx", "miami-fl", "denver-co", "seattle-wa", "nashville-tn", "chicago-il"];

export function popularShortcuts() {
  return POPULAR.map((slug) => CITIES.find((c) => c.slug === slug))
    .filter((c): c is (typeof CITIES)[number] => Boolean(c))
    .map((c) => ({ href: `/city/${c.slug}/`, label: c.cityName, thumb: thumb(cityHero(c.slug)) }));
}
