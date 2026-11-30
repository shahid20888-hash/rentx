import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStateBySlug, getCitiesByStateSlug, getStates } from "@/lib/data";
import { CityCard } from "@/components/CityCard";
import { Callout } from "@/components/Callout";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LeadForm } from "@/components/LeadForm";
import { GUIDES } from "@/lib/guides";
import { InternalLinks } from "@/components/InternalLinks";
import { SeoLongform } from "@/components/SeoLongform";
import { buildStateSeoLongform } from "@/lib/seoLongformContent";
import { indexSentence } from "@/components/IndexMeter";
import { COST_ROWS } from "@/components/CostBreakdownTable";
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

  return buildMetadata({
    title: `${state.name} cost of living`,
    description: `Compare the cost of living across ${state.name} cities: rent, home prices, groceries, utilities, transport and healthcare against the US average.`,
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
  const topCities = cities.slice(0, 6).map((city) => ({
    label: `${city.cityName}, ${city.stateCode}`,
    slug: city.slug
  }));
  const guides = GUIDES.slice(0, 3).map((guide) => ({
    title: guide.meta.title,
    slug: guide.slug
  }));
  const seoLongform = buildStateSeoLongform(state, cities);
  const resource = getStateResource(state.code);
  const sorted = [...cities].sort((a, b) => a.indices.overall - b.indices.overall);
  const avg = (key: (typeof COST_ROWS)[number]["key"]) =>
    cities.length ? Math.round(cities.reduce((sum, c) => sum + c.indices[key], 0) / cities.length) : 100;

  return (
    <div className="space-y-14">
      <header className="sign-panel space-y-6 px-6 py-8 sm:px-10 sm:py-10">
        <Breadcrumbs
          tone="dark"
          items={[
            { label: "Home", href: "/" },
            { label: "States", href: "/states" },
            { label: state.name }
          ]}
        />
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Cost of living in {state.name}
        </h1>
        {cities.length > 0 && (
          <p className="max-w-2xl text-lg leading-relaxed text-white/85">
            Across the {cities.length} {state.name} {cities.length === 1 ? "city" : "cities"} we track, the average
            cost index is {avg("overall")}, {indexSentence(avg("overall")).toLowerCase()}.{" "}
            {sorted.length > 1 &&
              `${sorted[0].cityName} is the most affordable at ${sorted[0].indices.overall}; ${
                sorted[sorted.length - 1].cityName
              } is the priciest at ${sorted[sorted.length - 1].indices.overall}.`}
          </p>
        )}
      </header>

      <section aria-label="Cities in this state" className="space-y-5">
        <h2 className="section-title">Cities in {state.name}, most affordable first</h2>
        {cities.length === 0 ? (
          <p className="text-ink/75">We are adding city-level data for this state.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((city) => (
              <CityCard
                key={city.slug}
                name={city.cityName}
                stateCode={city.stateCode}
                slug={city.slug}
                costIndex={city.indices.overall}
              />
            ))}
          </div>
        )}
      </section>

      {cities.length > 0 && (
        <section aria-labelledby="state-avg" className="rounded-xl border border-line bg-white p-6 sm:p-8">
          <h2 id="state-avg" className="section-title">
            {state.name} averages by category
          </h2>
          <dl className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-7">
            {COST_ROWS.map((row) => (
              <div key={row.key} className="rounded-lg bg-paper p-4">
                <dt className="text-sm text-muted">{row.label}</dt>
                <dd className="font-display text-2xl font-extrabold">{avg(row.key)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">Simple average of the cities above. US average = 100.</p>
        </section>
      )}

      <section aria-labelledby="state-help" className="grid gap-4 md:grid-cols-2">
        <h2 id="state-help" className="sr-only">
          Official help in {state.name}
        </h2>
        {resource && (
          <div className="rounded-xl border border-line bg-white p-6">
            <h3 className="font-display text-lg font-bold">Verify a real estate license in {state.name}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/75">
              Agents and brokers must be licensed by the {resource.agency}. Check any agent before you sign.
            </p>
            <a href={resource.licenseLookupUrl} target="_blank" rel="noopener noreferrer" className="text-link mt-3 inline-block">
              Official license lookup
            </a>
          </div>
        )}
        <div className="rounded-xl border border-line bg-white p-6">
          <h3 className="font-display text-lg font-bold">Free housing counseling</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-ink/75">
            HUD-approved counselors in {state.name} give independent advice on renting, buying and budgeting.
          </p>
          <a href={HUD_COUNSELOR_URL} target="_blank" rel="noopener noreferrer" className="text-link mt-3 inline-block">
            Find a counselor by ZIP code
          </a>
        </div>
      </section>

      <InternalLinks kind="state" stateName={state.name} topCities={topCities} guideLinks={guides} />

      <section className="grid gap-6 md:grid-cols-2 md:items-start">
        <Callout title="Need local context?" tone="success">
          A local expert can help you compare neighborhood-level rent, taxes, commute costs, and schools before you decide.
        </Callout>
        <LeadForm city={state.slug} state={state.code} compact />
      </section>

      <SeoLongform {...seoLongform} />
    </div>
  );
}
