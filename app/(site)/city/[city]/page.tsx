import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LATEST_RPP_YEAR, US_ACS, getCities, getCityBySlug, getStateByCode } from "@/lib/data";
import { TITLE_YEAR, buildMetadata, fitTitle } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { Gallery } from "@/components/interactive/Gallery";
import { PlaceCard } from "@/components/interactive/PlaceCard";
import { MorphLink } from "@/components/interactive/MorphLink";
import { cityGallery, cityHero } from "@/lib/photos";
import { citySummary } from "@/lib/placeSummary";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FAQ } from "@/components/FAQ";
import { cityPageSchema } from "@/lib/schema";
import { RentPrices } from "@/components/RentPrices";
import { StatPills } from "@/components/StatPills";
import { CostBreakdownTable } from "@/components/CostBreakdownTable";
import { BudgetEstimator } from "@/components/BudgetEstimator";
import { InternalLinks } from "@/components/InternalLinks";
import { GUIDES } from "@/lib/guides";
import { LeadForm } from "@/components/LeadForm";
import { AdSlot } from "@/components/AdSlot";
import { LocalHelp } from "@/components/LocalHelp";
import { indexPhrase, indexSentence } from "@/components/IndexMeter";
import { DollarTable } from "@/components/DollarTable";
import { CompareBars, TrendChart } from "@/components/PriceCharts";
import { SourceNote } from "@/components/SourceNote";
import { PlaceAnalysis } from "@/components/PlaceAnalysis";
import { buildCityNarrative, ordinal, populationLine } from "@/lib/placeNarrative";
import { builtPairsFor, compareHref } from "@/lib/comparePairs";
import { CommuteSection } from "@/components/CommuteSection";
import { NextCompare } from "@/components/NextCompare";
import { rentersInsurance } from "@/lib/insurance";
import { budgetOrigins, cityRank, milesBetween, pctDiff, rentShareOfIncome, usd } from "@/lib/metrics";

type CityPageProps = {
  params: Promise<{
    city: string;
  }>;
};

export function generateStaticParams() {
  return getCities().map((city) => ({
    city: city.slug
  }));
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { city: citySlug } = await params;
  const city = getCityBySlug(citySlug);
  if (!city) {
    return { title: "City not found" };
  }
  const local = city.cityAcs ?? city.metro.acs;
  return buildMetadata({
    title: fitTitle([
      `Cost of Living in ${city.cityName}, ${city.stateCode} (${TITLE_YEAR}): Rent, Income & Prices`,
      `Cost of Living in ${city.cityName}, ${city.stateCode} (${TITLE_YEAR}): Rent & Income`,
      `Cost of Living in ${city.cityName}, ${city.stateCode} (${TITLE_YEAR})`
    ]),
    description: `${city.cityName} metro prices are ${indexPhrase(city.metro.rpp.all)} (BEA ${LATEST_RPP_YEAR}). Median rent ${usd.format(
      local.medianRent
    )}/month, median household income ${usd.format(local.medianIncome)} (Census ACS).`,
    path: `/city/${city.slug}/`
  });
}

export default async function CityPage({ params }: CityPageProps) {
  const { city: citySlug } = await params;
  const city = getCityBySlug(citySlug);
  if (!city) {
    notFound();
  }

  const m = city.metro;
  const local = city.cityAcs ?? m.acs;
  const state = getStateByCode(city.stateCode);
  const allCities = getCities();
  const { rank, of } = cityRank(city);
  const shortMetro = m.name.split(",")[0];
  const rentVsUs = pctDiff(local.medianRent, US_ACS.medianRent);

  const nearest = allCities
    .filter((c) => c.slug !== city.slug)
    .map((c) => ({ c, miles: milesBetween(city, c) }))
    .sort((a, b) => a.miles - b.miles)
    .slice(0, 8);
  const nearbyCities = nearest.slice(0, 4).map(({ c }) => ({ label: `${c.cityName}, ${c.stateCode}`, slug: c.slug }));
  const compareLinks = nearest.slice(0, 3).map(({ c }) => ({
    label: `${city.cityName} vs ${c.cityName}`,
    href: compareHref(city.slug, c.slug)
  }));
  const guideLinks = GUIDES.slice(0, 3).map((guide) => ({ title: guide.meta.title, slug: guide.slug }));

  const narrative = buildCityNarrative(city);
  const gallery = [cityHero(city.slug), ...cityGallery(city.slug)].filter((p): p is NonNullable<typeof p> => Boolean(p));
  const ordered = allCities.filter((c) => c.slug !== "cambridge-ma" || city.slug === "cambridge-ma");
  const nextCity = ordered[(ordered.findIndex((c) => c.slug === city.slug) + 1) % ordered.length];
  const comparePartner = nearest[0]?.c;
  const citySchema = cityPageSchema(city);
  const insurance = state ? rentersInsurance(state.slug) : null;

  // "Next, compare": up to two built comparison pages with this city (nearest partner first), topped up
  // with the quick compare tool for the nearest cities, then the state page.
  const ownPairs = builtPairsFor(city.slug)
    .map((p) => ({ ...p, c: getCityBySlug(p.other) }))
    .filter((p): p is typeof p & { c: NonNullable<typeof p.c> } => Boolean(p.c))
    .sort((a, b) => Number(b.indexed) - Number(a.indexed) || milesBetween(city, a.c) - milesBetween(city, b.c))
    .slice(0, 2)
    .map((p) => ({ href: `/compare/${p.pair}/`, label: `${city.cityName} vs ${p.c.cityName}`, note: "Prices, rent, income and salary side by side" }));
  const toolLinks = nearest
    .filter(({ c }) => !ownPairs.some((p) => p.label.endsWith(` ${c.cityName}`)))
    .slice(0, 2 - ownPairs.length)
    .map(({ c, miles }) => ({ href: compareHref(city.slug, c.slug), label: `${city.cityName} vs ${c.cityName}`, note: `Nearby city, about ${Math.round(miles)} miles away` }));
  const nextLinks = [
    ...ownPairs,
    ...toolLinks,
    ...(state ? [{ href: `/state/${state.slug}/`, label: `${state.name} cost of living`, note: `Every large metro in ${state.name}, statewide rent and income` }] : [])
  ];

  const faqs = [
    {
      question: `Is ${city.cityName} expensive to live in?`,
      answer: `BEA's ${LATEST_RPP_YEAR} price level for the ${shortMetro} metro area is ${m.rpp.all.toFixed(1)}, ${indexPhrase(
        m.rpp.all
      )}. That ranks ${ordinal(rank)} of the ${of} cities on RentX, where 1st is the least expensive.`
    },
    {
      question: `What is the median rent in ${city.cityName}?`,
      answer: `${usd.format(local.medianRent)} a month (median gross rent, Census ACS 2020–2024), which is ${Math.abs(rentVsUs)}% ${
        rentVsUs >= 0 ? "above" : "below"
      } the US median of ${usd.format(US_ACS.medianRent)}. Gross rent includes utilities the tenant pays. Current asking rents for vacant units are usually higher than this figure.`
    },
    {
      question: `What income do I need to rent in ${city.cityName}?`,
      answer: `To keep median rent at or under 30% of gross income, a household needs about ${usd.format(
        Math.ceil((local.medianRent * 12) / 0.3 / 1000) * 1000
      )} a year. The median household here earns ${usd.format(local.medianIncome)}, and rent takes ${Math.round(
        rentShareOfIncome(local) * 100
      )}% of that.`
    },
    {
      question: "Where do these numbers come from?",
      answer:
        "Price levels come from the U.S. Bureau of Economic Analysis (Regional Price Parities). Rent, home values and incomes come from the Census Bureau's American Community Survey. Our methodology page explains each source and its limits."
    }
  ];

  return (
    <div className="space-y-16 sm:space-y-20">
      <PageHero
        photo={cityHero(city.slug)}
        morph
        breadcrumbs={
          <div className="mb-5">
            <Breadcrumbs
              tone="dark"
              items={[
                { label: "Home", href: "/" },
                ...(state ? [{ label: state.name, href: `/state/${state.slug}` }] : []),
                { label: city.cityName }
              ]}
            />
          </div>
        }
        eyebrow={`${state?.name ?? city.stateCode} · ${populationLine(city)}`}
        title={
          <>
            Cost of living in {city.cityName}
            <span className="text-white/70">, {city.stateCode}</span>
          </>
        }
        lead={
          <>
            Prices across the {shortMetro} metro area are {indexPhrase(m.rpp.all)}, and rents are {indexPhrase(m.rpp.housing)} (BEA, {LATEST_RPP_YEAR}). The
            median rent in {city.cityName} is {usd.format(local.medianRent)} a month (Census, 2020–2024).
          </>
        }
      >
        <StatPills
          items={[
            { label: "Overall prices", value: m.rpp.all.toFixed(1), note: indexSentence(m.rpp.all), warn: Math.abs(m.rpp.all - 100) < 1 ? undefined : m.rpp.all > 100 },
            { label: "Rent level", value: m.rpp.housing.toFixed(1), note: indexSentence(m.rpp.housing), warn: Math.abs(m.rpp.housing - 100) < 1 ? undefined : m.rpp.housing > 100 },
            { label: "Median rent", value: usd.format(local.medianRent), note: "per month, in the city" },
            { label: "Median income", value: usd.format(local.medianIncome), note: "per household, per year" }
          ]}
        />
      </PageHero>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        <CostBreakdownTable
          rpp={m.rpp}
          placeLabel={`the ${shortMetro} metro area`}
          insurance={insurance && state ? { annual: insurance.annual, year: insurance.year, stateName: state.name, cityName: city.cityName } : undefined}
        />
        <div className="space-y-6 lg:sticky lg:top-24">
          <BudgetEstimator
            placeName={city.cityName}
            destination={{ all: m.rpp.all, housing: m.rpp.housing }}
            origins={budgetOrigins().filter((o) => o.id !== `city:${city.slug}`)}
            defaultOriginId="state:TX"
          />
          {compareLinks.length > 0 && (
            <div className="rounded-xl border border-line bg-white p-6">
              <h2 className="font-display text-lg font-bold">Compare {city.cityName} with nearby cities</h2>
              <ul className="mt-3 space-y-2">
                {compareLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href as Route} className="text-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <AdSlot format="display" placement="city-after-costs" />

      <DollarTable
        title={`Rent, home values and income in ${city.cityName}`}
        caption={`The city itself, its metro area, ${state?.name ?? "the state"} and the US, side by side.`}
        rows={[
          ...(city.cityAcs ? [{ label: `${city.cityName} (city)`, acs: city.cityAcs, highlight: true }] : []),
          { label: `${shortMetro} metro`, acs: m.acs },
          ...(state ? [{ label: state.name, acs: state.acs }] : []),
          { label: "United States", acs: US_ACS }
        ]}
      />

      <RentPrices city={city} />

      <section aria-labelledby="charts-heading" className="rounded-xl border border-line bg-white p-6 sm:p-8">
        <h2 id="charts-heading" className="section-title">
          {city.cityName} against {state?.name ?? "its state"} and the US
        </h2>
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <CompareBars
            title={`Price levels in ${LATEST_RPP_YEAR}: ${shortMetro} metro, ${state?.name}, and the US`}
            groups={[
              {
                heading: "Overall prices",
                bars: [
                  { label: `${city.cityName} metro`, value: m.rpp.all, tone: m.rpp.all >= 100 ? "amber" : "sign" },
                  ...(state ? [{ label: state.name, value: state.rpp.all, tone: "ink" as const }] : []),
                  { label: "United States", value: 100, tone: "ink" as const }
                ]
              },
              {
                heading: "Rents",
                bars: [
                  { label: `${city.cityName} metro`, value: m.rpp.housing, tone: m.rpp.housing >= 100 ? "amber" : "sign" },
                  ...(state ? [{ label: state.name, value: state.rpp.housing, tone: "ink" as const }] : []),
                  { label: "United States", value: 100, tone: "ink" as const }
                ]
              }
            ]}
          />
          <div>
            <h3 className="font-display text-base font-bold">Overall price level, 2008–{LATEST_RPP_YEAR}</h3>
            <TrendChart
              title={`Overall price level over time, ${shortMetro} metro and ${state?.name}`}
              series={[
                { label: `${city.cityName} metro`, history: m.rppHistory, tone: "sign" },
                ...(state ? [{ label: state.name, history: state.rppHistory, tone: "amber" as const }] : [])
              ]}
            />
          </div>
        </div>
        <SourceNote sources={["bea"]} className="mt-6" />
      </section>

      <AdSlot format="inArticle" placement="city-after-charts" />

      {gallery.length > 0 && (
        <section aria-labelledby="gallery-heading">
          <h2 id="gallery-heading" className="section-title">
            {city.cityName} in photos
          </h2>
          <div className="mt-6">
            <Gallery photos={gallery} title={city.cityName} />
          </div>
        </section>
      )}

      <PlaceAnalysis
        title={`What the numbers say about ${city.cityName}`}
        intro={`This analysis of ${city.cityName} combines BEA's ${LATEST_RPP_YEAR} price levels for the ${m.name} metro area with Census 2020–2024 medians for the city itself.`}
        sections={narrative}
      />

      <CommuteSection city={city} state={state} shortMetro={shortMetro} />

      <section aria-labelledby="nearby-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="nearby-heading" className="section-title">
            Nearby cities
          </h2>
          <Link href="/cities" className="text-link text-[15px]">
            All cities
          </Link>
        </div>
        <ul className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
          {nearest.map(({ c, miles }) => (
            <li key={c.slug} className="w-[72vw] max-w-[280px] shrink-0 snap-start sm:w-[260px]">
              <PlaceCard place={{ ...citySummary(c), sub: `${c.stateCode} · ${Math.round(miles)} mi` }} variant="tall" />
            </li>
          ))}
        </ul>
      </section>

      {comparePartner && (
        <section aria-labelledby="compare-with-heading">
          <h2 id="compare-with-heading" className="section-title">
            Compare with
          </h2>
          <MorphLink href={compareHref(city.slug, comparePartner.slug)} className="photo-card group mt-6 border border-line">
            <div className="relative grid aspect-[16/7] grid-cols-2 gap-0.5">
              <Photo photo={cityHero(city.slug)} sizes="50vw" fill credit="none" />
              <Photo photo={cityHero(comparePartner.slug)} sizes="50vw" fill credit="none" />
              <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white font-display text-xl font-semibold text-ink shadow-lift">
                vs
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <p className="font-display text-xl font-semibold text-ink">
                {city.cityName} vs {comparePartner.cityName}
              </p>
              <span className="text-[15px] font-semibold text-brand">See the full comparison →</span>
            </div>
          </MorphLink>
        </section>
      )}

      <LocalHelp cityName={city.cityName} stateCode={city.stateCode} stateName={state?.name} lat={city.lat} lng={city.lng} />

      <AdSlot format="display" placement="city-before-faq" />

      {state && (
        <InternalLinks
          kind="city"
          stateSlug={state.slug}
          stateName={state.name}
          citySlug={city.slug}
          nearbyCities={nearbyCities}
          guideLinks={guideLinks}
          compareLinks={compareLinks}
        />
      )}

      <section className="grid gap-6 md:grid-cols-2 md:items-start">
        <FAQ items={faqs} />
        <LeadForm city={city.slug} state={city.stateCode} compact />
      </section>

      <NextCompare links={nextLinks} />

      <AdSlot format="multiplex" placement="city-multiplex" />

      <MorphLink href={`/city/${nextCity.slug}/`} className="photo-card group relative block overflow-hidden rounded-[28px] text-white">
        <div className="relative aspect-[16/9] sm:aspect-[21/8]">
          <Photo photo={cityHero(nextCity.slug)} sizes="100vw" fill credit="none" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/40 to-transparent" />
          <div className="absolute inset-y-0 left-0 flex flex-col justify-center p-6 sm:p-10">
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-white/75">Next city</p>
            <p className="mt-2 font-display text-4xl font-semibold text-white sm:text-5xl">{nextCity.cityName} →</p>
            <p className="mt-2 text-white/85">
              {nextCity.stateCode} · price level {nextCity.metro.rpp.all.toFixed(1)}
            </p>
          </div>
        </div>
      </MorphLink>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(citySchema) }} />
    </div>
  );
}
