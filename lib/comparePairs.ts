import { getCityBySlug } from "./data";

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
