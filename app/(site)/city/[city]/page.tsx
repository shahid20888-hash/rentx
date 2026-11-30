import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LATEST_RPP_YEAR, US_ACS, getCities, getCityBySlug, getStateByCode } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FAQ } from "@/components/FAQ";
import { cityPageSchema } from "@/lib/schema";
import { StatPills } from "@/components/StatPills";
import { CostBreakdownTable } from "@/components/CostBreakdownTable";
import { BudgetEstimator } from "@/components/BudgetEstimator";
import { InternalLinks } from "@/components/InternalLinks";
import { GUIDES } from "@/lib/guides";
import { LeadForm } from "@/components/LeadForm";
import { AdSlot } from "@/components/AdSlot";
import { LocalHelp } from "@/components/LocalHelp";
import { indexSentence } from "@/components/IndexMeter";
import { DollarTable } from "@/components/DollarTable";
import { CompareBars, TrendChart } from "@/components/PriceCharts";
import { SourceNote } from "@/components/SourceNote";
import { PlaceAnalysis } from "@/components/PlaceAnalysis";
import { buildCityNarrative, ordinal, populationLine } from "@/lib/placeNarrative";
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
    title: `Cost of living in ${city.cityName}, ${city.stateCode}`,
    description: `${city.cityName} metro prices are ${indexSentence(city.metro.rpp.all).toLowerCase()} (BEA ${LATEST_RPP_YEAR}). Median rent ${usd.format(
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
    .slice(0, 4);
  const nearbyCities = nearest.map(({ c }) => ({ label: `${c.cityName}, ${c.stateCode}`, slug: c.slug }));
  const compareLinks = nearest.slice(0, 3).map(({ c }) => ({
    label: `${city.cityName} vs ${c.cityName}`,
    pair: `${city.slug}-vs-${c.slug}`
  }));
  const guideLinks = GUIDES.slice(0, 3).map((guide) => ({ title: guide.meta.title, slug: guide.slug }));

  const narrative = buildCityNarrative(city);
  const citySchema = cityPageSchema(city);

  const faqs = [
    {
      question: `Is ${city.cityName} expensive to live in?`,
      answer: `BEA's ${LATEST_RPP_YEAR} price level for the ${shortMetro} metro area is ${m.rpp.all.toFixed(1)}, ${indexSentence(
        m.rpp.all
      ).toLowerCase()}. That ranks ${ordinal(rank)} of the ${of} cities on RentX, where 1st is the least expensive.`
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
    <div className="space-y-14">
      {/* Hero */}
      <header className="sign-panel space-y-8 px-6 py-8 sm:px-10 sm:py-10">
        <Breadcrumbs
          tone="dark"
          items={[
            { label: "Home", href: "/" },
            ...(state ? [{ label: state.name, href: `/state/${state.slug}` }] : []),
            { label: city.cityName }
          ]}
        />
        <div className="space-y-3">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Cost of living in {city.cityName}, {city.stateCode}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-white/90">
            Prices across the {shortMetro} metro area are {indexSentence(m.rpp.all).toLowerCase()}, and rents are{" "}
            {indexSentence(m.rpp.housing).toLowerCase()}. The metro is home to {populationLine(city)}.
          </p>
        </div>
        <StatPills
          items={[
            { label: "Overall prices", value: m.rpp.all.toFixed(1), note: indexSentence(m.rpp.all), warn: m.rpp.all >= 101 },
            { label: "Rent level", value: m.rpp.housing.toFixed(1), note: indexSentence(m.rpp.housing), warn: m.rpp.housing >= 101 },
            { label: "Median rent", value: usd.format(local.medianRent), note: "per month, in the city" },
            { label: "Median income", value: usd.format(local.medianIncome), note: "per household, per year" }
          ]}
        />
      </header>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        <CostBreakdownTable rpp={m.rpp} placeLabel={`the ${shortMetro} metro area`} />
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
                  <li key={link.pair}>
                    <Link href={`/compare/${link.pair}`} className="text-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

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

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE} />

      <PlaceAnalysis
        title={`What the numbers say about ${city.cityName}`}
        intro={`This analysis of ${city.cityName} combines BEA's ${LATEST_RPP_YEAR} price levels for the ${m.name} metro area with Census 2020–2024 medians for the city itself.`}
        sections={narrative}
      />

      <LocalHelp cityName={city.cityName} stateCode={city.stateCode} stateName={state?.name} lat={city.lat} lng={city.lng} />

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

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(citySchema) }} />
    </div>
  );
}
