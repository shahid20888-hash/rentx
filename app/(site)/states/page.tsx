import type { Metadata } from "next";
import Link from "next/link";
import { LATEST_RPP_YEAR, getStates } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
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

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Cost of living by state
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">
          All 50 states and the District of Columbia, from least to most expensive by the Bureau of Economic
          Analysis&apos;s {LATEST_RPP_YEAR} price levels (US = 100). The last column divides median household income by the
          price level, so you can see what a typical income buys in each state.
        </p>
      </header>

      <section aria-label="States ranked by price level" className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-[15px]">
          <thead className="border-b border-line bg-paper text-sm text-muted">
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
              <tr key={state.slug} className="hover:bg-paper/70">
                <td className="px-4 py-3 text-muted">{i + 1}</td>
                <td className="px-4 py-3">
                  <Link href={`/state/${state.slug}`} className="font-semibold text-ink no-underline hover:text-sign">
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
