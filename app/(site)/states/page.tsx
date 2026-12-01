import type { Metadata } from "next";
import Link from "next/link";
import { LATEST_RPP_YEAR, getStates } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { PlaceExplorer, type ExplorerItem } from "@/components/interactive/PlaceExplorer";
import { stateSummary } from "@/lib/placeSummary";
import { regionOf } from "@/lib/regions";
import { getPhoto } from "@/lib/photos";
import { IndexMeter } from "@/components/IndexMeter";
import { SourceNote } from "@/components/SourceNote";
import { priceAdjustedIncome, usd } from "@/lib/metrics";

export const metadata: Metadata = buildMetadata({
  title: "Cost of living by state",
  description: `All 50 states and DC ranked by BEA ${LATEST_RPP_YEAR} price level, with rent levels, median rent and median household income adjusted for local prices.`,
  path: "/states/"
});

export default function StatesPage() {
  const states = [...getStates()].sort((a, b) => a.rpp.all - b.rpp.all);
  const items: ExplorerItem[] = [...getStates()].sort((a, b) => a.name.localeCompare(b.name)).map((s) => ({ ...stateSummary(s), region: regionOf(s.code) }));

  return (
    <div className="space-y-12">
      <PageHero
        photo={getPhoto("page-states")}
        size="compact"
        eyebrow="50 states + DC"
        title="Explore states"
        lead={`Every state and the District of Columbia, coloured by BEA's ${LATEST_RPP_YEAR} price level. Tap a state for a quick look.`}
      />
      <Suspense fallback={null}>
        <PlaceExplorer items={items} noun="states" />
      </Suspense>
      <h2 className="section-title pt-6">All states ranked</h2>
      <p className="-mt-6 max-w-2xl text-[16px] text-ink/75">
        From least to most expensive. The last column divides median household income by the price level, so you can see what a
        typical income buys in each state.
      </p>

      <section aria-label="States ranked by price level" className="overflow-x-auto rounded-card border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-[15px]">
          <thead className="border-b border-line bg-mist text-sm text-muted">
            <tr>
              <th scope="col" className="w-14 px-4 py-3 font-semibold">Rank</th>
              <th scope="col" className="px-4 py-3 font-semibold">State</th>
              <th scope="col" className="hidden w-1/4 px-4 py-3 font-semibold lg:table-cell">Compared with US</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Price level</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Rent level</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Median rent</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Income, price-adjusted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {states.map((state, i) => (
              <tr key={state.slug} className="hover:bg-mist/70">
                <td className="px-4 py-3 text-muted">{i + 1}</td>
                <td className="px-4 py-3">
                  <Link href={`/state/${state.slug}`} className="font-semibold text-ink no-underline hover:text-brand">
                    {state.name}
                  </Link>
                </td>
                <td className="hidden px-4 py-3 lg:table-cell">
                  <IndexMeter value={state.rpp.all} size="sm" label={state.name} />
                </td>
                <td className="px-4 py-3 text-right font-display font-extrabold tabular-nums">{state.rpp.all.toFixed(1)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{state.rpp.housing.toFixed(1)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{usd.format(state.acs.medianRent)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{usd.format(priceAdjustedIncome(state.acs, state.rpp))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <SourceNote
        sources={["bea", "acs"]}
        note="Price-adjusted income = median household income ÷ (price level ÷ 100)."
      />
    </div>
  );
}
