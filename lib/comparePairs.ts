import { CITIES, STATES, getCityBySlug } from "./data";
import { milesBetween } from "./metrics";
import { buildCityNarrative, buildStateNarrative } from "./placeNarrative";

/**
 * Hand-picked moves people commonly research: big-metro to lower-cost metro, regional neighbours,
 * and coast-to-coast job moves. Only these are pre-built and listed in the sitemap; any other pair
 * still renders on demand but is marked noindex so we never publish thousands of near-identical pages.
 */
const FEATURED: [string, string][] = [
  ["san-francisco-ca", "austin-tx"],
  ["san-francisco-ca", "sacramento-ca"],
  ["san-francisco-ca", "seattle-wa"],
  ["san-jose-ca", "boise-id"],
  ["los-angeles-ca", "phoenix-az"],
  ["los-angeles-ca", "las-vegas-nv"],
  ["los-angeles-ca", "dallas-tx"],
  ["los-angeles-ca", "riverside-ca"],
  ["san-diego-ca", "tucson-az"],
  ["new-york-ny", "miami-fl"],
  ["new-york-ny", "philadelphia-pa"],
  ["new-york-ny", "charlotte-nc"],
  ["new-york-ny", "tampa-fl"],
  ["new-york-ny", "boston-ma"],
  ["boston-ma", "providence-ri"],
  ["boston-ma", "raleigh-nc"],
  ["washington-dc", "baltimore-md"],
  ["washington-dc", "richmond-va"],
  ["chicago-il", "milwaukee-wi"],
  ["chicago-il", "indianapolis-in"],
  ["chicago-il", "minneapolis-mn"],
  ["seattle-wa", "portland-or"],
  ["seattle-wa", "spokane-wa"],
  ["seattle-wa", "boise-id"],
  ["denver-co", "colorado-springs-co"],
  ["denver-co", "salt-lake-city-ut"],
  ["boulder-co", "denver-co"],
  ["austin-tx", "san-antonio-tx"],
  ["austin-tx", "dallas-tx"],
  ["dallas-tx", "houston-tx"],
  ["houston-tx", "new-orleans-la"],
  ["miami-fl", "orlando-fl"],
  ["miami-fl", "tampa-fl"],
  ["orlando-fl", "jacksonville-fl"],
  ["atlanta-ga", "charlotte-nc"],
  ["atlanta-ga", "nashville-tn"],
  ["nashville-tn", "knoxville-tn"],
  ["phoenix-az", "tucson-az"],
  ["raleigh-nc", "durham-nc"],
  ["detroit-mi", "grand-rapids-mi"],
  ["columbus-oh", "cincinnati-oh"],
  ["buffalo-ny", "rochester-ny"]
];

export function getFeaturedPairs(): string[] {
  return FEATURED.filter(([a, b]) => getCityBySlug(a) && getCityBySlug(b)).map(([a, b]) => `${a}-vs-${b}`);
}

export function isFeaturedPair(pair: string): boolean {
  return getFeaturedPairs().includes(pair);
}

/**
 * Every pair page the site links to, so a static export can pre-build all of them:
 * featured pairs, each city's three nearest neighbours, the cheaper/pricier pairs named in
 * city and state analyses, plus the reverse of each (every pair page links to its reverse).
 * Pairs outside the featured list are built with noindex.
 */
export function getAllLinkedPairs(): string[] {
  const pairs = new Set(getFeaturedPairs());
  const fromLinks = (sections: { links?: { href: string }[] }[]) => {
    for (const s of sections) for (const l of s.links ?? []) if (l.href.startsWith("/compare/")) pairs.add(l.href.replace("/compare/", "").replace(/\/$/, ""));
  };
  for (const city of CITIES) {
    CITIES.filter((c) => c.slug !== city.slug)
      .map((c) => ({ c, miles: milesBetween(city, c) }))
      .sort((a, b) => a.miles - b.miles)
      .slice(0, 3)
      .forEach(({ c }) => pairs.add(`${city.slug}-vs-${c.slug}`));
    fromLinks(buildCityNarrative(city));
  }
  for (const state of STATES) fromLinks(buildStateNarrative(state));
  for (const p of [...pairs]) {
    const [a, b] = p.split("-vs-");
    pairs.add(`${b}-vs-${a}`);
  }
  return [...pairs].sort();
}
