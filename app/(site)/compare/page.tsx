import { AdSlot } from "@/components/AdSlot";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { getPhoto } from "@/lib/photos";
import Link from "next/link";
import { getCities } from "@/lib/data";
import { Suspense } from "react";
import { getAllLinkedPairs, getFeaturedPairs } from "@/lib/comparePairs";
import { QuickCompare } from "@/components/QuickCompare";
import { TITLE_YEAR, buildMetadata } from "@/lib/seo";
import { CompareWidget } from "@/components/CompareWidget";

export const metadata: Metadata = buildMetadata({
  title: `Cost of Living Comparison: Compare 100+ US Cities (${TITLE_YEAR})`,
  description:
    "Compare the cost of living between any two of 100+ US cities: prices, rent, income and the salary you would need. Free, from official BEA and Census data.",
  path: "/compare/"
});

export default function ComparePage() {
  const cities = getCities();

  const bySlug = new Map(cities.map((c) => [c.slug, c]));
  const pairs = getFeaturedPairs().map((pair) => {
    const [a, b] = pair.split("-vs-");
    return { from: bySlug.get(a)!, to: bySlug.get(b)! };
  });
  const sameState = pairs.filter((p) => p.from.stateCode === p.to.stateCode);
  const crossState = pairs.filter((p) => p.from.stateCode !== p.to.stateCode);

  const groups = [
    {
      title: "Moves within the same state",
      text: "Staying in-state keeps your state taxes and licensing the same. See how much a different metro changes prices and rent.",
      pairs: sameState
    },
    {
      title: "Moves across state lines",
      text: "Common relocations between large metros, including moves out of the most expensive coastal areas.",
      pairs: crossState
    }
  ];

  return (
    <div className="space-y-14">
      <PageHero
        photo={getPhoto("page-compare")}
        size="compact"
        eyebrow="Compare"
        title="Cost of living comparison between US cities"
        lead="Compare the cost of living between any two of 100+ US cities. Each comparison shows official BEA price levels in five categories, Census rents and household incomes, and the salary you would need in the new city to keep the same buying power."
      />

      <CompareWidget cities={cities.map((c) => ({ slug: c.slug, cityName: c.cityName, stateCode: c.stateCode }))} />

      <Suspense fallback={null}>
        <QuickCompare prebuilt={getAllLinkedPairs()} />
      </Suspense>

      {groups.map((group, g) => [
        // Ads go between groups, never inside a list of links: after the first group, and after the
        // middle one when there are at least four.
        g === 1 || (groups.length >= 4 && g === Math.ceil(groups.length / 2) && g > 2) ? (
          <AdSlot key={`ad-${g}`} format="display" placement={g === 1 ? "list-after-first-group" : "list-middle"} />
        ) : null,
        <section key={group.title} className="space-y-5">
          <div>
            <h2 className="section-title">{group.title}</h2>
            <p className="mt-1 text-[16px] text-ink/75">{group.text}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.pairs.map(({ from, to }) => {
              const pct = Math.round(((to.metro.rpp.all - from.metro.rpp.all) / from.metro.rpp.all) * 1000) / 10;
              return (
                <li key={`${from.slug}-${to.slug}`}>
                  <Link
                    href={`/compare/${from.slug}-vs-${to.slug}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-line bg-white p-4 no-underline transition-colors hover:border-sign"
                  >
                    <span className="font-semibold text-ink">
                      {from.cityName} to {to.cityName}
                    </span>
                    <span
                      className={`shrink-0 rounded-md px-2 py-1 text-sm font-bold ${
                        pct > 0 ? "bg-pricier-soft text-pricier-ink" : pct < 0 ? "bg-cheaper-soft text-cheaper-ink" : "bg-paper text-muted"
                      }`}
                    >
                      {pct === 0 ? "Same" : `${pct > 0 ? "+" : "−"}${Math.abs(pct).toFixed(1)}%`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ])}
    </div>
  );
}
