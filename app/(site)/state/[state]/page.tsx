import { AdSlot } from "@/components/AdSlot";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LATEST_RPP_YEAR, US_ACS, getCitiesByStateSlug, getStateBySlug, getStates } from "@/lib/data";
import { PageHero } from "@/components/PageHero";
import { PlaceCard } from "@/components/interactive/PlaceCard";
import { citySummary } from "@/lib/placeSummary";
import { stateHero } from "@/lib/photos";
import { TITLE_YEAR, buildMetadata, fitTitle } from "@/lib/seo";
import Link from "next/link";
import { FAQ } from "@/components/FAQ";
import { RENTERS_HUB_PATH, rentersInsurance } from "@/lib/insurance";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LeadForm } from "@/components/LeadForm";
import { GUIDES } from "@/lib/guides";
import { InternalLinks } from "@/components/InternalLinks";
import { indexPhrase, indexSentence } from "@/components/IndexMeter";
import { CostBreakdownTable } from "@/components/CostBreakdownTable";
import { DollarTable } from "@/components/DollarTable";
import { CompareBars, TrendChart } from "@/components/PriceCharts";
import { SourceNote } from "@/components/SourceNote";
import { PlaceAnalysis } from "@/components/PlaceAnalysis";
import { StatPills } from "@/components/StatPills";
import { buildStateNarrative, ordinal } from "@/lib/placeNarrative";
import { stateRank, usd } from "@/lib/metrics";
import { HUD_COUNSELOR_URL, getStateResource } from "@/lib/stateResources";

type StatePageProps = {
  params: Promise<{
    state: string;
  }>;
};

export function generateStaticParams() {
  return getStates().map((state) => ({
    state: state.slug
  }));
}

export async function generateMetadata({ params }: StatePageProps): Promise<Metadata> {
  const { state: stateSlug } = await params;
  const state = getStateBySlug(stateSlug);
  if (!state) {
    return { title: "State not found" };
  }
  const { rank } = stateRank(state);
  return buildMetadata({
    title: fitTitle([
      ...(getCitiesByStateSlug(state.slug).length > 1 ? [`Cost of Living in ${state.name} (${TITLE_YEAR}): Rent, Income & Cities Compared`, `Cost of Living in ${state.name} (${TITLE_YEAR}): Rent, Income & Cities`] : []),
      `Cost of Living in ${state.name} (${TITLE_YEAR}): Rent & Income`,
      `Cost of Living in ${state.name} (${TITLE_YEAR})`
    ]),
    description: `${state.name} prices are ${indexPhrase(state.rpp.all)} (BEA ${LATEST_RPP_YEAR}), ${ordinal(
      rank
    )} lowest of 51. Median rent ${usd.format(state.acs.medianRent)}/month and median household income ${usd.format(state.acs.medianIncome)}.`,
    path: `/state/${state.slug}/`
  });
}

export default async function StatePage({ params }: StatePageProps) {
  const { state: stateSlug } = await params;
  const state = getStateBySlug(stateSlug);

  if (!state) {
    notFound();
  }

  const cities = getCitiesByStateSlug(state.slug);
  const sorted = [...cities].sort((a, b) => a.metro.rpp.all - b.metro.rpp.all);
  const topCities = sorted.slice(0, 6).map((city) => ({ label: `${city.cityName}, ${city.stateCode}`, slug: city.slug }));
  const guides = GUIDES.slice(0, 3).map((guide) => ({ title: guide.meta.title, slug: guide.slug }));
  const resource = getStateResource(state.code);
  const { rank, of } = stateRank(state);
  const narrative = buildStateNarrative(state);
  const insurance = rentersInsurance(state.slug);
  const allStates = getStates();
  const rentRank = 1 + allStates.filter((s) => s.acs.medianRent < state.acs.medianRent).length;
  const rentVsUs = Math.round(((state.acs.medianRent - US_ACS.medianRent) / US_ACS.medianRent) * 100);
  const incomeFor30 = Math.ceil((state.acs.medianRent * 12) / 0.3 / 1000) * 1000;
  const cheapestCity = sorted[0];
  const priciestCity = sorted[sorted.length - 1];
  const stateFaqs = [
    {
      question: `How much is rent in ${state.name}?`,
      answer: `The median gross rent in ${state.name} is ${usd.format(state.acs.medianRent)} a month (Census ACS 2020–2024), ${Math.abs(rentVsUs)}% ${
        rentVsUs >= 0 ? "above" : "below"
      } the US median of ${usd.format(US_ACS.medianRent)}. It is the ${ordinal(rentRank)} lowest of the 50 states and DC. Gross rent includes utilities the tenant pays.`
    },
    {
      question: `Is ${state.name} expensive to live in?`,
      answer: `BEA's ${LATEST_RPP_YEAR} price level for ${state.name} is ${state.rpp.all.toFixed(1)} (US = 100), ${indexPhrase(state.rpp.all)}. That ranks ${ordinal(rank)} of ${of}, where 1st is the least expensive. Rents alone have a price level of ${state.rpp.housing.toFixed(1)}.`
    },
    {
      question: `What income do I need to rent in ${state.name}?`,
      answer: `To keep the median rent at or under 30% of gross income, a household needs about ${usd.format(incomeFor30)} a year. The median household in ${state.name} earns ${usd.format(state.acs.medianIncome)}.`
    },
    ...(insurance
      ? [
          {
            question: `How much is renters insurance in ${state.name}?`,
            answer: `The average renters (HO-4) premium in ${state.name} was $${insurance.annual} a year in ${insurance.year}, about $${insurance.monthly.toFixed(2)} a month, according to the NAIC. That ranks ${ordinal(insurance.rank)} of ${insurance.count}, counting from the cheapest.`
          }
        ]
      : [])
  ];

  return (
    <div className="space-y-16 sm:space-y-20">
      <PageHero
        photo={stateHero(state.slug)}
        morph
        breadcrumbs={
          <div className="mb-5">
            <Breadcrumbs
              tone="dark"
              items={[
                { label: "Home", href: "/" },
                { label: "States", href: "/states" },
                { label: state.name }
              ]}
            />
          </div>
        }
        eyebrow={`${ordinal(rank)} lowest price level of ${of}`}
        title={`Cost of living in ${state.name}`}
        lead={
          <>
            Prices in {state.name} are {indexPhrase(state.rpp.all)} in BEA&apos;s {LATEST_RPP_YEAR} figures, and rents are {indexPhrase(state.rpp.housing)}. The
            median rent is {usd.format(state.acs.medianRent)} a month (Census, 2020–2024).
          </>
        }
      >
        <StatPills
          items={[
            { label: "Overall prices", value: state.rpp.all.toFixed(1), note: indexSentence(state.rpp.all), warn: Math.abs(state.rpp.all - 100) < 1 ? undefined : state.rpp.all > 100 },
            { label: "Rent level", value: state.rpp.housing.toFixed(1), note: indexSentence(state.rpp.housing), warn: Math.abs(state.rpp.housing - 100) < 1 ? undefined : state.rpp.housing > 100 },
            { label: "Median rent", value: usd.format(state.acs.medianRent), note: "per month" },
            { label: "Median income", value: usd.format(state.acs.medianIncome), note: "per household, per year" }
          ]}
        />
      </PageHero>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
        <CostBreakdownTable rpp={state.rpp} placeLabel={state.name} />
        <div className="rounded-card border border-line bg-white p-6 sm:p-8">
          <h2 className="section-title">{state.name} since 2008</h2>
          <p className="mt-2 text-[15px] text-ink/75">Overall price level relative to the US average.</p>
          <div className="mt-4">
            <TrendChart title={`${state.name} overall price level, 2008–${LATEST_RPP_YEAR}`} series={[{ label: state.name, history: state.rppHistory, tone: "sign" }]} />
          </div>
          <SourceNote sources={["bea"]} className="mt-4" />
        </div>
      </section>

      <section aria-label="Cities in this state" className="space-y-5">
        <h2 className="section-title">
          {cities.length > 0 ? `Large metros in ${state.name}, least expensive first` : `Large metros in ${state.name}`}
        </h2>
        {cities.length === 0 ? (
          <p className="max-w-2xl text-ink/80">
            None of {state.name}&apos;s metro areas is among the 100 largest in the US, so RentX shows statewide figures
            for {state.name}. The analysis below covers the state as a whole.
          </p>
        ) : (
          <>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {sorted.map((city) => (
                <li key={city.slug}>
                  <PlaceCard place={citySummary(city)} />
                </li>
              ))}
            </ul>
            {cities.length > 1 && (
              <div className="rounded-card border border-line bg-white p-6 sm:p-8">
                <CompareBars
                  title={`Rent levels in ${state.name}'s large metros, ${LATEST_RPP_YEAR}`}
                  groups={[
                    {
                      heading: "Rent level by metro (US = 100)",
                      bars: [
                        ...sorted.map((c) => ({ label: c.cityName, value: c.metro.rpp.housing, tone: (c.metro.rpp.housing >= 100 ? "amber" : "sign") as "amber" | "sign" })),
                        { label: `${state.name} overall`, value: state.rpp.housing, tone: "ink" as const }
                      ]
                    }
                  ]}
                />
                <SourceNote sources={["bea"]} className="mt-4" />
              </div>
            )}
          </>
        )}
      </section>

      <AdSlot format="display" placement="state-after-cities" />

      <DollarTable
        title={`Rent, home values and income in ${state.name}`}
        rows={[
          { label: state.name, acs: state.acs, highlight: true },
          ...sorted.map((c) => ({ label: `${c.cityName} metro`, acs: c.metro.acs })),
          { label: "United States", acs: US_ACS }
        ]}
      />

      <section aria-labelledby="typical-rent-heading" className="max-w-3xl space-y-4 text-[16px] leading-relaxed text-ink/80">
        <h2 id="typical-rent-heading" className="section-title text-ink">
          Typical rent in {state.name}
        </h2>
        <p>
          The median gross rent in {state.name} is <strong className="text-ink">{usd.format(state.acs.medianRent)} a month</strong>,{" "}
          {Math.abs(rentVsUs)}% {rentVsUs >= 0 ? "above" : "below"} the US median of {usd.format(US_ACS.medianRent)} and the {ordinal(rentRank)} lowest of
          the 50 states and DC. Gross rent is contract rent plus the utilities the tenant pays. To keep that rent at or under 30% of gross income, a
          household needs about {usd.format(incomeFor30)} a year; the median household here earns {usd.format(state.acs.medianIncome)}.
          {state.acs.rentBurdenedShare != null
            ? ` ${state.acs.rentBurdenedShare.toFixed(1)}% of renter households in ${state.name} spend 30% or more of their income on rent.`
            : ""}
        </p>
        {cities.length > 1 && cheapestCity && priciestCity ? (
          <p>
            Among the {cities.length} large metros in the table above, the {cheapestCity.cityName} area has the lowest overall price level (
            {cheapestCity.metro.rpp.all.toFixed(1)}) and median rent of {usd.format(cheapestCity.metro.acs.medianRent)}, while the{" "}
            {priciestCity.cityName} area has the highest ({priciestCity.metro.rpp.all.toFixed(1)}) and median rent of{" "}
            {usd.format(priciestCity.metro.acs.medianRent)}.
          </p>
        ) : cities.length === 0 ? (
          <p>
            RentX does not yet cover a metro area in {state.name}, so there is no city-level comparison here; the figures above are statewide.
          </p>
        ) : null}
        {insurance && (
          <p>
            Average renters insurance in {state.name}: <strong className="text-ink">${insurance.annual}/yr</strong> (NAIC, {insurance.year}), about $
            {insurance.monthly.toFixed(2)} a month.{" "}
            <Link href={RENTERS_HUB_PATH} className="text-link">
              Compare renters insurance by state
            </Link>
          </p>
        )}
        <p className="text-sm text-muted">
          Sources for the {state.name} figures: Census Bureau American Community Survey 5-year estimates 2020–2024 (tables B25064, B19013,
          B25070); BEA Regional Price Parities{" "}
          {LATEST_RPP_YEAR}
          {insurance ? "; NAIC Homeowners Insurance Report, data for 2023" : ""}.
        </p>
      </section>

      <PlaceAnalysis
        title={`Cost of living in ${state.name}: what the numbers say`}
        intro={`Everything below is calculated from BEA's ${LATEST_RPP_YEAR} regional price parities and the Census Bureau's 2020–2024 American Community Survey for ${state.name}.`}
        sections={narrative}
      />

      <AdSlot format="inArticle" placement="state-before-help" />

      <section aria-labelledby="state-help" className="grid gap-4 md:grid-cols-2">
        <h2 id="state-help" className="sr-only">
          Official help in {state.name}
        </h2>
        {resource && (
          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="font-display text-lg font-bold">Verify a real estate license in {state.name}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/75">
              Agents and brokers must be licensed by the {resource.agency}. Check any agent before you sign.
            </p>
            <a href={resource.licenseLookupUrl} target="_blank" rel="noopener noreferrer" className="text-link mt-3 inline-block">
              Official license lookup
            </a>
          </div>
        )}
        <div className="rounded-card border border-line bg-white p-6">
          <h3 className="font-display text-lg font-bold">Free housing counseling</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-ink/75">
            HUD-approved counselors in {state.name} give independent advice on renting, buying and budgeting.
          </p>
          <a href={HUD_COUNSELOR_URL} target="_blank" rel="noopener noreferrer" className="text-link mt-3 inline-block">
            Find a counselor by ZIP code
          </a>
        </div>
      </section>

      <section className="max-w-3xl">
        <FAQ items={stateFaqs} />
      </section>

      {topCities.length > 0 && <InternalLinks kind="state" stateName={state.name} topCities={topCities} guideLinks={guides} />}

      <section className="max-w-xl">
        <LeadForm city={state.slug} state={state.code} compact />
      </section>
    </div>
  );
}
