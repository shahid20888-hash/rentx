import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LATEST_RPP_YEAR, getCities } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { SourceNote } from "@/components/SourceNote";
import { PageHero } from "@/components/PageHero";
import { IndexMeter } from "@/components/IndexMeter";
import { PlaceExplorer, type ExplorerItem } from "@/components/interactive/PlaceExplorer";
import { citySummary } from "@/lib/placeSummary";
import { regionOf } from "@/lib/regions";
import { getPhoto } from "@/lib/photos";
import { usd } from "@/lib/metrics";

export const metadata: Metadata = buildMetadata({
  title: "Cities",
  description: "Price levels, rents and incomes for the main city of each of the 100 largest US metro areas, from BEA and Census data.",
  path: "/cities/"
});

export default function CitiesPage() {
  const cities = getCities();
  const items: ExplorerItem[] = cities.map((c) => ({ ...citySummary(c), region: regionOf(c.stateCode), population: c.metro.population }));
  const ranked = [...cities].sort((a, b) => a.metro.rpp.all - b.metro.rpp.all);

  const table = (
    <div className="overflow-x-auto rounded-card border border-line bg-white">
      <table className="w-full min-w-[640px] text-left text-[15px]">
        <thead className="border-b border-line bg-mist text-sm text-muted">
          <tr>
            <th scope="col" className="w-14 px-4 py-3 font-semibold">Rank</th>
            <th scope="col" className="px-4 py-3 font-semibold">City</th>
            <th scope="col" className="hidden w-1/3 px-4 py-3 font-semibold md:table-cell">Compared with US average</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Price level</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Median rent</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {ranked.map((c, i) => (
            <tr key={c.slug} className="hover:bg-mist/70">
              <td className="px-4 py-3 text-muted">{i + 1}</td>
              <td className="px-4 py-3">
                <Link href={`/city/${c.slug}`} className="font-semibold text-ink no-underline hover:text-brand">
                  {c.cityName}, {c.stateCode}
                </Link>
              </td>
              <td className="hidden px-4 py-3 md:table-cell">
                <IndexMeter value={c.metro.rpp.all} size="sm" label={c.cityName} />
              </td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums">{c.metro.rpp.all.toFixed(1)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{usd.format((c.cityAcs ?? c.metro.acs).medianRent)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-12">
      <PageHero
        photo={getPhoto("page-cities")}
        size="compact"
        eyebrow={`${cities.length} cities`}
        title="Explore cities"
        lead="The main city of each of the 100 largest US metro areas, plus Cambridge and Boulder. Tap a city for a quick look, or open its full guide."
      />
      <Suspense fallback={null}>
        <PlaceExplorer items={items} noun="cities" table={table} />
      </Suspense>
      <SourceNote sources={["bea", "acs", "popest"]} note={`Price levels are for each city's metro area in ${LATEST_RPP_YEAR}.`} />
    </div>
  );
}
