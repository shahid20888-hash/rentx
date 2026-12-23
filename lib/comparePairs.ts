import { compareToolHref } from "./compareParams";
import { getCityBySlug } from "./data";

/**
 * Hand-picked moves people commonly research: big-metro to lower-cost metro, regional neighbors,
 * and coast-to-coast job moves. These, plus the legacy pairs below, are the only pair pages that are built;
 * any other pair is compared in the browser on /compare/ so we never publish near-identical pages.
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

/**
 * Pair URLs from the old site that Google Search Console still reports (last crawled Jul–Sep 2026).
 * They are built as real pages from the same template and data so the old links keep working.
 * Those that pass the same content audit as the featured pairs (scripts/audit-content.mjs, 350+ unique
 * words) are indexed and listed in the sitemap; the few in LEGACY_NOINDEX fall short and render with noindex.
 */
export const LEGACY_PAIRS: string[] = [
  "tucson-az-vs-new-york-ny", "austin-tx-vs-seattle-wa", "cambridge-ma-vs-miami-fl",
  "los-angeles-ca-vs-miami-fl", "austin-tx-vs-los-angeles-ca", "san-diego-ca-vs-orlando-fl",
  "phoenix-az-vs-miami-fl", "orlando-fl-vs-houston-tx", "tucson-az-vs-miami-fl",
  "cambridge-ma-vs-san-francisco-ca", "denver-co-vs-atlanta-ga", "new-york-ny-vs-los-angeles-ca",
  "tucson-az-vs-chicago-il", "spokane-wa-vs-san-diego-ca", "tucson-az-vs-spokane-wa",
  "phoenix-az-vs-denver-co", "new-york-ny-vs-orlando-fl", "phoenix-az-vs-austin-tx",
  "chicago-il-vs-phoenix-az", "los-angeles-ca-vs-seattle-wa", "chicago-il-vs-cambridge-ma",
  "buffalo-ny-vs-cambridge-ma", "miami-fl-vs-buffalo-ny", "san-francisco-ca-vs-denver-co",
  "los-angeles-ca-vs-austin-tx", "seattle-wa-vs-miami-fl", "dallas-tx-vs-atlanta-ga",
  "chicago-il-vs-miami-fl", "houston-tx-vs-chicago-il", "chicago-il-vs-austin-tx",
  "new-york-ny-vs-chicago-il", "denver-co-vs-buffalo-ny", "buffalo-ny-vs-spokane-wa",
  "san-francisco-ca-vs-orlando-fl", "miami-fl-vs-spokane-wa", "dallas-tx-vs-spokane-wa",
  "boulder-co-vs-orlando-fl", "boston-ma-vs-chicago-il", "dallas-tx-vs-cambridge-ma",
  "boulder-co-vs-san-diego-ca", "miami-fl-vs-austin-tx", "austin-tx-vs-miami-fl",
  "boulder-co-vs-houston-tx", "spokane-wa-vs-boulder-co", "cambridge-ma-vs-denver-co",
  "orlando-fl-vs-san-francisco-ca", "houston-tx-vs-spokane-wa", "tucson-az-vs-orlando-fl"
];

/** Legacy pairs under the 350 unique-word threshold on December 2, 2026: kept as noindex pages. */
const LEGACY_NOINDEX = new Set([
  "chicago-il-vs-cambridge-ma", "los-angeles-ca-vs-austin-tx", "denver-co-vs-buffalo-ny", "san-francisco-ca-vs-orlando-fl",
  "boston-ma-vs-chicago-il", "miami-fl-vs-austin-tx", "austin-tx-vs-miami-fl"
]);

const bothCitiesExist = (pair: string) => pair.split("-vs-").every((slug) => getCityBySlug(slug));

export function getFeaturedPairs(): string[] {
  return FEATURED.filter(([a, b]) => getCityBySlug(a) && getCityBySlug(b)).map(([a, b]) => `${a}-vs-${b}`);
}

/** Pairs that are indexed and listed in the sitemap: featured pairs plus legacy pairs that pass the content audit. */
export function getIndexedPairs(): string[] {
  const featured = getFeaturedPairs();
  return [...featured, ...LEGACY_PAIRS.filter((p) => bothCitiesExist(p) && !LEGACY_NOINDEX.has(p) && !featured.includes(p))];
}

export function isIndexedPair(pair: string): boolean {
  return getIndexedPairs().includes(pair);
}

/**
 * Every pair page that is built: the indexed pairs (featured + legacy pairs that pass the content audit,
 * all in the sitemap) plus the remaining legacy pairs from Search Console, which render with noindex so
 * those old URLs keep working. No other pair has a page; links to other pairs go to the quick compare
 * tool on /compare/ (see compareHref).
 */
export function getAllLinkedPairs(): string[] {
  return [...new Set([...getIndexedPairs(), ...LEGACY_PAIRS.filter(bothCitiesExist)])].sort();
}

let built: Set<string> | null = null;
const isBuilt = (pair: string) => (built ??= new Set(getAllLinkedPairs())).has(pair);

/**
 * Link target for comparing two cities: the pair page if it is built (in either order), otherwise the
 * quick compare tool on /compare/, which compares any two cities in the browser.
 */
export function compareHref(fromSlug: string, toSlug: string): string {
  if (isBuilt(`${fromSlug}-vs-${toSlug}`)) return `/compare/${fromSlug}-vs-${toSlug}/`;
  if (isBuilt(`${toSlug}-vs-${fromSlug}`)) return `/compare/${toSlug}-vs-${fromSlug}/`;
  return compareToolHref(fromSlug, toSlug);
}

/** True when the pair has its own page. */
export function isBuiltPair(pair: string): boolean {
  return isBuilt(pair);
}

/** Built pair pages that include a city, indexed pages first. Each entry gives the other city's slug. */
export function builtPairsFor(slug: string): { pair: string; other: string; indexed: boolean }[] {
  return getAllLinkedPairs()
    .map((pair) => ({ pair, parts: pair.split("-vs-") }))
    .filter(({ parts }) => parts.length === 2 && parts.includes(slug))
    .map(({ pair, parts }) => ({ pair, other: parts[0] === slug ? parts[1] : parts[0], indexed: isIndexedPair(pair) }))
    .sort((a, b) => Number(b.indexed) - Number(a.indexed));
}
