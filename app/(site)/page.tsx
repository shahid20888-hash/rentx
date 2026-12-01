import Link from "next/link";
import type { Metadata } from "next";
import { LATEST_RPP_YEAR, getCities, getStates, getCitiesByStateSlug } from "@/lib/data";
import { SourceNote } from "@/components/SourceNote";
import { getLatestGuides } from "@/lib/guides";
import { INSIGHTS, INSIGHTS_PUBLISHED } from "@/lib/insights";
import { CityCard } from "@/components/CityCard";
import { StateCard } from "@/components/StateCard";
import { SearchBar } from "@/components/SearchBar";
import { CompareWidget } from "@/components/CompareWidget";
import { IndexMeter, indexSentence } from "@/components/IndexMeter";
import { AdSlot } from "@/components/AdSlot";
import { AD_SLOT_HOME } from "@/lib/ads";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Compare the cost of living in US cities",
  description:
    "Compare price levels, rents, home values and incomes in the 100 largest US metros and all 50 states, using BEA and Census data.",
  path: "/"
});

export default function HomePage() {
  const cities = getCities();
  const states = getStates();
  const ranked = [...cities].sort((a, b) => a.metro.rpp.all - b.metro.rpp.all);
  const furthest = ranked.slice(0, 3);
  const popularCities = cities.slice(0, 6);
  const latestGuides = getLatestGuides(3);
  const featuredInsights = INSIGHTS_PUBLISHED ? INSIGHTS.slice(0, 6) : [];

  return (
    <div className="space-y-20">
      {/* Hero: the road sign */}
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="sign-panel animate-sign-in px-6 py-10 sm:px-12 sm:py-14">
          <h1 className="max-w-[16ch] font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
            What will life cost in your next city?
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
            RentX compares prices, rents and incomes in {cities.length} US cities and all 50 states using official BEA and
            Census data, measured against a national average of 100.
          </p>
          <div className="mt-8 max-w-xl">
            <SearchBar variant="dark" />
          </div>
        </div>

        <aside
          aria-labelledby="furthest-heading"
          className="animate-sign-in-late flex flex-col rounded-sign bg-ink p-6 text-white sm:p-8"
        >
          <h2 id="furthest-heading" className="font-display text-xl font-bold text-white">
            Where your dollar goes furthest
          </h2>
          <p className="mt-1 text-sm text-white/75">Lowest overall price level among the cities we track (BEA {LATEST_RPP_YEAR})</p>
          <ol className="mt-6 flex-1 divide-y divide-white/10">
            {furthest.map((city) => (
              <li key={city.slug}>
                <Link
                  href={`/city/${city.slug}`}
                  className="flex items-center justify-between gap-4 py-4 no-underline hover:text-amber"
                >
                  <span>
                    <span className="block font-display text-lg font-bold">{city.cityName}</span>
                    <span className="text-sm text-white/75">{indexSentence(city.metro.rpp.all)}</span>
                  </span>
                  <span className="font-display text-3xl font-extrabold">{city.metro.rpp.all.toFixed(1)}</span>
                </Link>
              </li>
            ))}
          </ol>
          <Link href="/cities" className="mt-4 text-sm font-semibold text-amber underline-offset-4 hover:underline">
            See every city ranked
          </Link>
        </aside>
      </section>

      {/* How to read the numbers */}
      <section aria-labelledby="read-heading" className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
        <div>
          <h2 id="read-heading" className="section-title">
            How to read a cost index
          </h2>
          <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink/80">
            Price levels on RentX are the Bureau of Economic Analysis&apos;s regional price parities, where the US average
            is 100. A metro at 125 is about a quarter more expensive than average; one at 90 is about a tenth cheaper.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { value: 88, title: "Below 100", text: "Cheaper than average. Shown in green." },
            { value: 100, title: "Exactly 100", text: "Right on the US average." },
            { value: 135, title: "Above 100", text: "Pricier than average. Shown in amber." }
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-line bg-white p-5">
              <p className="font-display text-lg font-bold text-ink">{item.title}</p>
              <p className="mb-5 mt-1 text-sm text-muted">{item.text}</p>
              <IndexMeter value={item.value} size="sm" label={`Example ${item.value}`} />
            </div>
          ))}
        </div>
      </section>

      {/* Popular cities */}
      <section aria-labelledby="popular-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="popular-heading" className="section-title">
            The largest metros
          </h2>
          <Link href="/cities" className="text-link text-[15px]">
            All {cities.length} cities
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularCities.map((city) => (
            <CityCard
              key={city.slug}
              name={city.cityName}
              stateCode={city.stateCode}
              slug={city.slug}
              costIndex={city.metro.rpp.all}
            />
          ))}
        </div>
      </section>

      <CompareWidget cities={cities.map((c) => ({ slug: c.slug, cityName: c.cityName, stateCode: c.stateCode }))} />

      {/* Full ranking: the densest, most useful view of the data */}
      <section aria-labelledby="ranking-heading" className="space-y-6">
        <div>
          <h2 id="ranking-heading" className="section-title">
            Every city, from most to least affordable
          </h2>
          <p className="mt-2 max-w-2xl text-[16px] text-ink/75">
            Overall price level of each city&apos;s metro area in {LATEST_RPP_YEAR}. Open a city for rents, incomes and the
            full category breakdown.
          </p>
          <SourceNote sources={["bea"]} className="mt-2" />
        </div>
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full text-left text-[15px]">
            <thead className="border-b border-line bg-paper text-sm text-muted">
              <tr>
                <th scope="col" className="w-14 px-4 py-3 font-semibold">
                  Rank
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  City
                </th>
                <th scope="col" className="hidden w-1/3 px-4 py-3 font-semibold md:table-cell">
                  Compared with US average
                </th>
                <th scope="col" className="w-24 px-4 py-3 text-right font-semibold">
                  Price level
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ranked.map((city, index) => (
                <tr key={city.slug} className="hover:bg-paper/70">
                  <td className="px-4 py-3 text-muted">{index + 1}</td>
                  <td className="px-4 py-3">
                    <Link href={`/city/${city.slug}`} className="font-semibold text-ink no-underline hover:text-sign">
                      {city.cityName}, {city.stateCode}
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <IndexMeter value={city.metro.rpp.all} size="sm" label={city.cityName} />
                  </td>
                  <td className="px-4 py-3 text-right font-display text-lg font-extrabold">{city.metro.rpp.all.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdSlot slot={AD_SLOT_HOME} />

      {/* States */}
      <section aria-labelledby="states-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="states-heading" className="section-title">
            Browse by state
          </h2>
          <Link href="/states" className="text-link text-[15px]">
            All states
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {states.map((state) => (
            <StateCard
              key={state.slug}
              name={state.name}
              code={state.code}
              slug={state.slug}
              cityCount={getCitiesByStateSlug(state.slug).length}
            />
          ))}
        </div>
      </section>

      {featuredInsights.length > 0 && (
        <section aria-labelledby="insights-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="insights-heading" className="section-title">
              What the data shows
            </h2>
            <Link href="/insights" className="text-link text-[15px]">
              All insights
            </Link>
          </div>
          <ul className="grid gap-x-8 gap-y-6 md:grid-cols-3">
            {featuredInsights.map((item) => (
              <li key={item.slug} className="border-t-[3px] border-sign pt-5">
                <h3 className="font-display text-xl font-bold leading-snug">
                  <Link href={`/insights/${item.slug}`} className="text-ink no-underline hover:text-sign">
                    {item.meta.title}
                  </Link>
                </h3>
                <p className="mt-2 font-serif text-[1.02rem] leading-relaxed text-ink/75">{item.meta.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Guides */}
      <section aria-labelledby="guides-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="guides-heading" className="section-title">
            Plan the move
          </h2>
          <Link href="/guides" className="text-link text-[15px]">
            All guides
          </Link>
        </div>
        <div className="grid gap-x-8 gap-y-6 md:grid-cols-3">
          {latestGuides.map((guide) => (
            <article key={guide.slug} className="border-t-[3px] border-ink pt-5">
              <h3 className="font-display text-xl font-bold leading-snug">
                <Link href={`/guides/${guide.slug}`} className="text-ink no-underline hover:text-sign">
                  {guide.title}
                </Link>
              </h3>
              <p className="mt-2 font-serif text-[1.02rem] leading-relaxed text-ink/75">{guide.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
