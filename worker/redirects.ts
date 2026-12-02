/**
 * Permanent redirects for URLs from the old site that Google Search Console still reports as 404.
 * Old articles lived under /insights/ and, earlier, /articles/. Each one goes straight (one 301, no
 * chain) to the closest current page: a matching article, a guide, or the city page for
 * city-specific articles. Nothing is sent to the homepage, which Google treats as a soft 404.
 *
 * Every target must be a page that exists in ./out and ends with a trailing slash.
 */
const OLD_ARTICLES: Record<string, string> = {
  "relocation-budget-template": "/insights/hidden-costs-of-moving-to-another-state/",
  "inflation-impact-on-cost-of-living": "/insights/what-a-cost-of-living-index-can-tell-you/",
  "most-expensive-us-cities-analysis": "/insights/most-and-least-expensive-states-2024/",
  "compare-cities-before-relocating": "/compare/",
  "affordable-cities-for-families-2026": "/insights/cheapest-large-metros-for-renters/",
  "houston-family-cost-of-living-2026": "/city/houston-tx/",
  "houston-cost-of-living-family-of-four-2026": "/city/houston-tx/",
  "salary-needed-dallas-tx-2026": "/city/dallas-tx/",
  "salary-needed-to-live-comfortably-in-dallas-tx-2026": "/city/dallas-tx/",
  "california-to-texas-moving-cost-2026": "/insights/moving-from-california-to-texas/",
  "rent-affordability-75000-salary-2026": "/insights/rent-burden-by-state-and-metro/",
  "single-person-monthly-cost-of-living-us-2026": "/guides/cost-of-living-basics/",
  "monthly-cost-of-living-single-person-us-2026": "/guides/cost-of-living-basics/",
  "texas-city-moving-budget-checklist": "/guides/moving-checklist/",
  "complete-guide-us-cost-of-living": "/guides/cost-of-living-basics/",
  "cost-of-living-index-explained": "/insights/what-a-cost-of-living-index-can-tell-you/",
  "grocery-cost-differences-by-region": "/insights/most-and-least-expensive-states-2024/",
  "healthcare-costs-by-region": "/guides/cost-of-living-basics/",
  "hidden-costs-moving-states": "/insights/hidden-costs-of-moving-to-another-state/",
  "property-taxes-by-state-explained": "/insights/property-taxes-by-state/",
  "rent-vs-buy-2026-full-breakdown": "/guides/rent-vs-buy/",
  "salary-needs-major-us-cities": "/insights/salary-needed-before-relocating/",
  "transportation-costs-urban-vs-suburban": "/insights/commute-times-by-metro/",
  "utility-costs-across-us-cities": "/insights/utility-prices-by-state/",
  "rental-listing-scams": "/insights/hud-approved-housing-counseling/"
};

const REDIRECTS = new Map<string, string>([
  ["/articles", "/insights/"],
  ["/guides/how-much-rent-can-i-afford-75000-salary", "/insights/rent-burden-by-state-and-metro/"],
  ...Object.entries(OLD_ARTICLES).flatMap(([slug, to]): [string, string][] => [
    [`/insights/${slug}`, to],
    [`/articles/${slug}`, to],
    [`/guides/${slug}`, to]
  ])
]);

/** The final target for an old path (with or without trailing slash), or null. */
export function legacyRedirect(pathname: string): string | null {
  const key = pathname.length > 1 ? pathname.replace(/\/+$/, "").toLowerCase() : pathname;
  return REDIRECTS.get(key) ?? null;
}

