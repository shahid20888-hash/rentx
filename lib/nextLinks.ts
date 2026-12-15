import { getCityBySlug, getStateByCode } from "@/lib/data";
import { compareHref, isBuiltPair } from "@/lib/comparePairs";
import type { NextLink } from "@/components/NextCompare";

/**
 * "Next, compare" links for an article: a comparison of the first two cities it discusses, the reverse
 * comparison when that page exists (otherwise the first city's page), and the first city's state page.
 * Articles without places get the comparison tool and the city and state explorers.
 */
export function articleNextLinks(citySlugs: string[] = []): NextLink[] {
  const [c0, c1] = citySlugs.map((s) => getCityBySlug(s)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  if (!c0) {
    return [
      { href: "/compare/", label: "Compare two cities", note: "Prices, rent, income and salary for any two of 100 cities" },
      { href: "/cities/", label: "Explore every city", note: "The 100 largest metros, ranked by price level" },
      { href: "/states/", label: "Compare the states", note: "All 50 states and DC side by side" }
    ];
  }
  const links: NextLink[] = [];
  if (c1) {
    links.push({ href: compareHref(c0.slug, c1.slug), label: `${c0.cityName} vs ${c1.cityName}`, note: "Prices, rent and income side by side" });
    const forward = `${c0.slug}-vs-${c1.slug}`;
    const reverse = `${c1.slug}-vs-${c0.slug}`;
    if (isBuiltPair(forward) && isBuiltPair(reverse)) {
      links.push({ href: `/compare/${reverse}/`, label: `${c1.cityName} vs ${c0.cityName}`, note: "The same move in the other direction" });
    }
  }
  if (links.length < 2) links.push({ href: `/city/${c0.slug}/`, label: `Cost of living in ${c0.cityName}`, note: "Prices, rent, income and commute times" });
  const state = getStateByCode(c0.stateCode);
  if (state) links.push({ href: `/state/${state.slug}/`, label: `${state.name} cost of living`, note: "Statewide rent and income, and every large metro" });
  return links.slice(0, 3);
}
