import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCities, getCitiesByStateSlug, getCityBySlug, getStateBySlug } from "@/lib/data";
import { Callout } from "@/components/Callout";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FAQ } from "@/components/FAQ";
import { cityPageSchema } from "@/lib/schema";
import { StatPills } from "@/components/StatPills";
import { CostBreakdownTable, COST_ROWS } from "@/components/CostBreakdownTable";
import { BudgetEstimator } from "@/components/BudgetEstimator";
import { InternalLinks } from "@/components/InternalLinks";
import { LeadForm } from "@/components/LeadForm";
import { GUIDES } from "@/lib/guides";
import { SeoLongform } from "@/components/SeoLongform";
import { AdSlot } from "@/components/AdSlot";
import { LocalHelp } from "@/components/LocalHelp";
import { indexSentence } from "@/components/IndexMeter";
import { buildCitySeoLongform } from "@/lib/seoLongformContent";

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

  const { overall, rent } = city.indices;
  return buildMetadata({
    title: `Cost of living in ${city.cityName}, ${city.stateCode}`,
    description: `${city.cityName} has an overall cost index of ${overall} (${indexSentence(
      overall
    ).toLowerCase()}) and a rent index of ${rent}. See the full breakdown and estimate your monthly budget.`,
    path: `/city/${city.slug}/`
  });
}

export default async function CityPage({ params }: CityPageProps) {
  const { city: citySlug } = await params;
  const city = getCityBySlug(citySlug);
  if (!city) {
    notFound();
  }

  const { indices } = city;
  const citySchema = cityPageSchema(city);
  const state = getStateBySlug(city.stateSlug);
  const nearby = getCitiesByStateSlug(city.stateSlug).filter((item) => item.slug !== city.slug);
  const allCities = getCities();
  const rank = [...allCities].sort((a, b) => a.indices.overall - b.indices.overall).findIndex((c) => c.slug === city.slug) + 1;

  // City-specific facts derived from its own numbers, so each page says something different.
  const categories = COST_ROWS.filter((row) => row.key !== "overall").map((row) => ({
    label: row.label,
    value: indices[row.key]
  }));
  const priciest = [...categories].sort((a, b) => b.value - a.value)[0];
  const cheapest = [...categories].sort((a, b) => a.value - b.value)[0];

  const nearbyCities = nearby.slice(0, 4).map((item) => ({
    label: `${item.cityName}, ${item.stateCode}`,
    slug: item.slug
  }));

  const guideLinks = GUIDES.slice(0, 3).map((guide) => ({
    title: guide.meta.title,
    slug: guide.slug
  }));

  const compareLinks = nearby.slice(0, 3).map((item) => ({
    label: `${city.cityName} vs ${item.cityName}`,
    pair: `${city.slug}-vs-${item.slug}`
  }));
  const seoLongform = buildCitySeoLongform(city, state, nearby);

  const faqs = [
    {
      question: `Is ${city.cityName} expensive to live in?`,
      answer: `${city.cityName} has an overall cost index of ${indices.overall}, which is ${indexSentence(
        indices.overall
      ).toLowerCase()}. It ranks ${rank} of ${allCities.length} cities on RentX, where 1 is the most affordable.`
    },
    {
      question: `What is the biggest cost in ${city.cityName}?`,
      answer: `Compared with the national average, ${priciest.label.toLowerCase()} stands out most in ${city.cityName} with an index of ${priciest.value}. ${cheapest.label} is the most affordable category at ${cheapest.value}.`
    },
    {
      question: `How should I use the rent and home price numbers for ${city.cityName}?`,
      answer:
        "Treat them as a starting point for comparing places. Before you sign a lease or make an offer, check current listings and local taxes for the neighborhoods you are considering."
    },
    {
      question: "Are these numbers a quote or financial advice?",
      answer: "No. They are planning estimates meant for comparison. Read our disclaimer and editorial policy for how they are produced."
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
          <p className="max-w-2xl text-lg leading-relaxed text-white/85">
            Living in {city.cityName} costs {indexSentence(indices.overall).toLowerCase()}. It ranks {rank} of{" "}
            {allCities.length} on RentX for affordability, with {priciest.label.toLowerCase()} the category that
            pushes budgets the most.
          </p>
        </div>
        <StatPills
          overall={indices.overall}
          rent={indices.rent}
          homePrice={indices.homePrice}
          utilities={indices.utilities}
        />
      </header>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        <CostBreakdownTable indices={indices} />
        <div className="space-y-6 lg:sticky lg:top-24">
          <BudgetEstimator cityName={city.cityName} stateCode={city.stateCode} overallIndex={indices.overall} />
          {compareLinks.length > 0 && (
            <div className="rounded-xl border border-line bg-white p-6">
              <h2 className="font-display text-lg font-bold">Compare {city.cityName} with</h2>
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

      <LocalHelp
        cityName={city.cityName}
        stateCode={city.stateCode}
        stateName={state?.name}
        lat={city.lat}
        lng={city.lng}
      />

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE} />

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
        <div className="space-y-6">
          <Callout title="Use this as a planning baseline" tone="warning">
            Local prices can shift quickly. Check current listings, tax rates and neighborhood conditions in{" "}
            {city.cityName} before making a final decision.
          </Callout>
          <FAQ items={faqs} />
        </div>
        <LeadForm city={city.slug} state={city.stateCode} compact />
      </section>

      <SeoLongform {...seoLongform} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(citySchema) }}
      />
    </div>
  );
}
