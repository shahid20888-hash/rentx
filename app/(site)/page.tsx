import Link from "next/link";
import type { Metadata, Route } from "next";
import { CITIES, LATEST_RPP_YEAR, STATES, getCityBySlug } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { INSIGHTS, INSIGHTS_PUBLISHED } from "@/lib/insights";
import { GUIDES } from "@/lib/guides";
import { citySummary, stateSummary } from "@/lib/placeSummary";
import { cityHero, getPhoto, lifestyle } from "@/lib/photos";
import { TOPIC_LABEL, guideCover, insightCover, readingMinutes } from "@/lib/articleInfo";
import usMap from "@/lib/generated/us-states-paths.json";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { HeroSearch } from "@/components/interactive/HeroSearch";
import { CountUp } from "@/components/interactive/CountUp";
import { PlaceCard } from "@/components/interactive/PlaceCard";
import { USMap } from "@/components/interactive/USMap";
import { RankToggle } from "@/components/interactive/RankToggle";
import { MorphLink } from "@/components/interactive/MorphLink";
import { CompareWidget } from "@/components/CompareWidget";
import { FAQ } from "@/components/FAQ";
import { AdSlot } from "@/components/AdSlot";
import { AD_UNITS } from "@/lib/ads";
import { secondaryButtonClass } from "@/components/ui/Button";
import { compareHref } from "@/lib/comparePairs";

export const metadata: Metadata = buildMetadata({
  title: "Compare the cost of living in US cities",
  description:
    "Compare price levels, rents, home values and incomes in the 100 largest US metros and all 50 states, using official BEA and Census data.",
  path: "/"
});

const FEATURED_CITIES = ["austin-tx", "miami-fl", "denver-co", "seattle-wa", "nashville-tn", "chicago-il", "phoenix-az", "boston-ma", "raleigh-nc", "san-diego-ca"];
const QUICK = ["austin-tx", "miami-fl", "denver-co", "seattle-wa", "nashville-tn"];
const PAIRS: [string, string][] = [
  ["san-francisco-ca", "austin-tx"],
  ["new-york-ny", "miami-fl"],
  ["los-angeles-ca", "phoenix-az"]
];

export default function HomePage() {
  const quick = QUICK.map((s) => getCityBySlug(s)).filter((c): c is NonNullable<typeof c> => Boolean(c)).map((c) => ({ label: `${c.cityName}, ${c.stateCode}`, href: `/city/${c.slug}/` }));
  const featured = FEATURED_CITIES.map((s) => getCityBySlug(s)).filter((c): c is NonNullable<typeof c> => Boolean(c)).map(citySummary);
  const ranked = [...CITIES].filter((c) => c.slug !== "cambridge-ma").sort((a, b) => a.metro.rpp.all - b.metro.rpp.all);
  const cheapest = ranked.slice(0, 8).map(citySummary);
  const priciest = ranked.slice(-8).reverse().map(citySummary);

  const stateByName = new Map(STATES.map((s) => [s.name, s]));
  const mapStates = Object.entries(usMap.states)
    .map(([, v]) => {
      const s = stateByName.get(v.name);
      return s ? { code: s.code, d: v.d, cx: v.cx, cy: v.cy, place: stateSummary(s) } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const insights = INSIGHTS_PUBLISHED ? INSIGHTS : [];
  const [lead, ...rest] = insights;
  const heroPhoto = getPhoto("page-home") ?? cityHero("chicago-il");
  const lifestylePhoto = lifestyle("moving-family") ?? getPhoto("cover-hidden-costs-of-moving-to-another-state");

  const faqs = [
    {
      question: "Where do RentX numbers come from?",
      answer: `Price levels are the Bureau of Economic Analysis's regional price parities for ${LATEST_RPP_YEAR}. Rents, home values and incomes are Census Bureau American Community Survey 5-year estimates for 2020–2024. Nothing is estimated or typed in by hand.`
    },
    {
      question: "What does a price level of 100 mean?",
      answer: "100 is the US average. A city at 110 is about 10% more expensive than average for the same goods and services; one at 90 is about 10% cheaper."
    },
    {
      question: "Which cities does RentX cover?",
      answer: `The main city of each of the 100 largest US metro areas, plus Cambridge, MA and Boulder, CO (${CITIES.length} in total), and all 50 states plus the District of Columbia.`
    },
    {
      question: "Do the numbers include taxes?",
      answer: "No. Price levels cover goods and services only. State income, sales and property taxes are separate, so check them for any move you are planning."
    },
    {
      question: "Is RentX free?",
      answer: "Yes. RentX is free to use and supported by advertising. Advertisers have no say in rankings or articles."
    }
  ];

  return (
    <div className="space-y-16 sm:space-y-28">
      {/* 1. Photo hero with search */}
      <PageHero
        photo={heroPhoto}
        size="tall"
        eyebrow="US cost of living, from official data"
        title="Find a city you can afford to love."
        lead={`Compare prices, rents and incomes across ${CITIES.length} US cities and every state, before you pack a single box.`}
      >
        <div className="max-w-2xl">
          <HeroSearch quick={quick} />
        </div>
        <dl className="mt-8 grid max-w-xl grid-cols-3 gap-4 border-t border-white/20 pt-6">
          <div>
            <dt className="text-sm text-white/75">States + DC</dt>
            <dd className="font-display text-3xl font-semibold sm:text-4xl">
              <CountUp value={STATES.length} />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-white/75">Cities</dt>
            <dd className="font-display text-3xl font-semibold sm:text-4xl">
              <CountUp value={CITIES.length} />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-white/75">Data</dt>
            <dd className="pt-1.5 text-[15px] font-semibold leading-snug">Official BEA &amp; Census</dd>
          </div>
        </dl>
      </PageHero>

      {/* 2. Explore cities */}
      <section aria-labelledby="explore-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Explore</p>
            <h2 id="explore-heading" className="section-title mt-2">
              Cities people are moving to
            </h2>
          </div>
          <Link href="/cities" className={secondaryButtonClass}>
            See all {CITIES.length} cities
          </Link>
        </div>
        <ul className="no-scrollbar full-bleed mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 sm:scroll-px-[max(1.5rem,calc((100vw_-_1240px)/2_+_2rem))] sm:px-[max(1.5rem,calc((100vw_-_1240px)/2_+_2rem))]">
          {featured.map((p, i) => (
            <li key={p.slug} className="w-[72vw] max-w-[300px] shrink-0 snap-start sm:w-[280px]">
              <PlaceCard place={p} variant="tall" priority={i < 2} />
            </li>
          ))}
        </ul>
      </section>

      <AdSlot slot={AD_UNITS.homeDisplay.slot} placement="home-after-explore" />

      {/* 3. Interactive map */}
      <section aria-labelledby="map-heading">
        <p className="eyebrow">Map</p>
        <h2 id="map-heading" className="section-title mt-2">
          Prices across the country
        </h2>
        <p className="mt-3 max-w-2xl text-[17px] text-ink/75">
          Each state is colored by BEA&apos;s {LATEST_RPP_YEAR} overall price level. Green is cheaper than the US average, orange is
          pricier.
        </p>
        <div className="mt-8">
          <USMap states={mapStates} viewBox={usMap.viewBox} />
        </div>
        <p className="mt-4 text-sm text-muted">
          Boundaries: U.S. Census Bureau cartographic boundary files (public domain). Prices:{" "}
          <Link href="/methodology" className="text-muted underline underline-offset-2 hover:text-brand">
            BEA Regional Price Parities {LATEST_RPP_YEAR}
          </Link>
          .
        </p>
      </section>

      {/* 4. Cheapest vs priciest */}
      <section aria-labelledby="rank-heading" className="full-bleed bg-mist py-20">
        <div className="mx-auto max-w-site px-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Rankings</p>
              <h2 id="rank-heading" className="section-title mt-2">
                Cheapest and priciest big metros
              </h2>
            </div>
            <Link href={"/cities/?view=table" as Route} className={secondaryButtonClass}>
              Full ranking table
            </Link>
          </div>
          <div className="mt-8">
            <RankToggle cheapest={cheapest} priciest={priciest} />
          </div>
        </div>
      </section>

      <AdSlot slot={AD_UNITS.homeDisplay.slot} placement="home-after-ranking" />

      {/* 5. Lifestyle band */}
      <section aria-labelledby="plan-heading" className="grid items-center gap-8 overflow-hidden rounded-[28px] bg-ink text-white lg:grid-cols-2">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[420px]">
          <Photo photo={lifestylePhoto} sizes="(min-width: 1024px) 620px, 100vw" fill credit="overlay" />
        </div>
        <div className="px-6 pb-10 lg:px-4 lg:py-14 lg:pr-12">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-white/70">Planning a move?</p>
          <h2 id="plan-heading" className="mt-3 font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
            Know what your budget looks like there.
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/85">
            Enter what you spend now and RentX scales it with the destination&apos;s rent and price levels. Then compare any two cities
            side by side.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={"/city/austin-tx/#budget-heading" as Route} className="press inline-flex min-h-11 items-center rounded-full bg-white px-6 text-[15px] font-semibold text-ink no-underline hover:bg-white/90 hover:text-ink">
              Estimate your budget
            </Link>
            <Link href="/compare" className="press inline-flex min-h-11 items-center rounded-full px-6 text-[15px] font-semibold text-white no-underline ring-1 ring-white/40 hover:bg-white/10 hover:text-white">
              Compare two cities
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Compare */}
      <section aria-labelledby="compare-heading-home">
        <p className="eyebrow">Compare</p>
        <h2 id="compare-heading-home" className="section-title mt-2">
          Popular moves, side by side
        </h2>
        <ul className="no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
          {PAIRS.map(([a, b]) => {
            const A = getCityBySlug(a)!;
            const B = getCityBySlug(b)!;
            const pct = Math.round(((B.metro.rpp.all - A.metro.rpp.all) / A.metro.rpp.all) * 1000) / 10;
            return (
              <li key={`${a}-${b}`} className="w-[80vw] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none">
                <MorphLink href={compareHref(a, b)} className="photo-card group border border-line">
                  <div className="relative grid aspect-[16/10] grid-cols-2 gap-0.5">
                    <Photo photo={cityHero(a)} sizes="(min-width: 768px) 200px, 50vw" fill credit="none" alt="" />
                    <Photo photo={cityHero(b)} sizes="(min-width: 768px) 200px, 50vw" fill credit="none" alt="" />
                    <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white font-display text-lg font-semibold text-ink shadow-lift">
                      vs
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <p className="font-semibold text-ink">
                      {A.cityName} → {B.cityName}
                    </p>
                    <span className={`chip ${pct > 0 ? "bg-pricier-soft text-pricier-ink" : "bg-cheaper-soft text-cheaper-ink"}`}>
                      {pct > 0 ? "+" : "−"}
                      {Math.abs(pct).toFixed(1)}%
                    </span>
                  </div>
                </MorphLink>
              </li>
            );
          })}
        </ul>
        <div className="mt-8">
          <CompareWidget cities={CITIES.map((c) => ({ slug: c.slug, cityName: c.cityName, stateCode: c.stateCode }))} />
        </div>
      </section>

      {/* 7. Insights magazine */}
      {lead && (
        <section aria-labelledby="insights-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Insights</p>
              <h2 id="insights-heading" className="section-title mt-2">
                What the data shows
              </h2>
            </div>
            <Link href="/insights" className={secondaryButtonClass}>
              All insights
            </Link>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <MorphLink href={`/insights/${lead.slug}/`} className="photo-card group border border-line">
              <div className="relative aspect-[16/10]">
                <Photo photo={insightCover(lead.slug)} sizes="(min-width: 1024px) 600px, 100vw" fill credit="none" alt="" />
              </div>
              <div className="p-6">
                <span className="chip bg-brand-soft text-brand-dark">{TOPIC_LABEL[lead.meta.topic]}</span>
                <h3 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink">{lead.meta.title}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-ink/75">{lead.meta.description}</p>
                <p className="mt-3 text-sm text-muted">{readingMinutes("insights", lead.slug)} min read</p>
              </div>
            </MorphLink>
            <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0">
              {rest.slice(0, 4).map((i) => (
                <li key={i.slug} className="w-[70vw] max-w-[300px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                  <MorphLink href={`/insights/${i.slug}/`} className="photo-card group h-full border border-line">
                    <div className="relative aspect-[16/10]">
                      <Photo photo={insightCover(i.slug)} sizes="(min-width: 1024px) 300px, 50vw" fill credit="none" alt="" />
                    </div>
                    <div className="p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-brand">{TOPIC_LABEL[i.meta.topic]}</span>
                      <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-ink">{i.meta.title}</h3>
                      <p className="mt-1 text-sm text-muted">{readingMinutes("insights", i.slug)} min read</p>
                    </div>
                  </MorphLink>
                </li>
              ))}
            </ul>
          </div>

          <h3 className="mt-14 font-display text-2xl font-semibold">Moving guides</h3>
          <ul className="no-scrollbar -mx-5 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
            {GUIDES.map((g) => (
              <li key={g.slug} className="w-[70vw] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none">
                <MorphLink href={`/guides/${g.slug}/`} className="photo-card group h-full border border-line">
                  <div className="relative aspect-[16/9]">
                    <Photo photo={guideCover(g.slug)} sizes="(min-width: 768px) 380px, 100vw" fill credit="none" alt="" />
                  </div>
                  <div className="p-4">
                    <h4 className="font-display text-lg font-semibold leading-snug text-ink">{g.meta.title}</h4>
                    <p className="mt-1 text-sm text-muted">{readingMinutes("guides", g.slug)} min read</p>
                  </div>
                </MorphLink>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[15px]">
            Budgeting for a rental?{" "}
            <Link href="/insights/renters-insurance-by-state" className="text-link">
              See the average cost of renters insurance in every state
            </Link>{" "}
            (NAIC data).
          </p>
        </section>
      )}

      <AdSlot format="multiplex" placement="home-multiplex" />

      {/* 8. Trust strip */}
      <section aria-label="Why trust RentX" className="full-bleed border-y border-line bg-mist">
        <div className="mx-auto grid max-w-site gap-6 px-5 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            ["Official federal data", "BEA price levels and Census rents and incomes, with the source under every table."],
            ["Updated every year", "Rebuilt from the agency files each time BEA and Census publish new figures."],
            ["Free and independent", "No paid rankings. Advertisers never see articles before they are published."]
          ].map(([t, d]) => (
            <div key={t}>
              <p className="font-display text-xl font-semibold">{t}</p>
              <p className="mt-1 text-[15px] text-ink/75">{d}</p>
            </div>
          ))}
          <p className="text-[15px] sm:col-span-3">
            <Link href="/methodology" className="text-link">
              How the numbers are built
            </Link>
          </p>
        </div>
      </section>

      {/* 9. FAQ */}
      <FAQ items={faqs} />
    </div>
  );
}
