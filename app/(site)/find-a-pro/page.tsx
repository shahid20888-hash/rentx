import type { Metadata } from "next";
import { LeadForm } from "@/components/LeadForm";
import { buildMetadata } from "@/lib/seo";
import { getStates } from "@/lib/data";
import { HUD_COUNSELOR_URL, getStateResource } from "@/lib/stateResources";

type FindAProPageProps = {
  searchParams?: Promise<{
    city?: string;
    intent?: string;
  }>;
};

export const metadata: Metadata = buildMetadata({
  title: "Get local help with your move",
  description:
    "Tell us where you are moving and what you need. We pass your request to a professional who knows that housing market.",
  path: "/find-a-pro/"
});

const steps = [
  {
    title: "Tell us your plans",
    text: "Share the city you are looking at, your timeline and whether you want to rent, buy or invest."
  },
  {
    title: "We review the request",
    text: "A person at RentX reads every request. We never sell your details to list brokers."
  },
  {
    title: "A local pro gets in touch",
    text: "If we have a suitable professional for that area, they contact you directly. There is no cost to you."
  }
];

export default async function FindAProPage({ searchParams }: FindAProPageProps) {
  const resolvedSearchParams = await searchParams;
  const cityQuery = (resolvedSearchParams?.city ?? "").trim();
  const states = getStates();

  return (
    <div className="space-y-16">
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <div className="space-y-8">
        <header className="space-y-4">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Get local help with your move
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-ink/80">
            Numbers get you to a shortlist. Someone who knows the neighborhoods gets you to the right street. Send us
            your plans and we will connect you with a local professional.
          </p>
        </header>

        <ol className="space-y-6">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sign font-display font-extrabold text-white"
              >
                {index + 1}
              </span>
              <div>
                <h2 className="font-display text-lg font-bold">{step.title}</h2>
                <p className="mt-1 text-[16px] leading-relaxed text-ink/75">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="text-sm text-muted">
          RentX may receive a referral fee from professionals we connect you with. See our{" "}
          <a href="/advertising-disclosure/" className="text-link">
            advertising disclosure
          </a>
          .
        </p>
      </div>

      <LeadForm city={cityQuery} />
    </div>

      <section aria-labelledby="self-serve" className="space-y-5">
        <div>
          <h2 id="self-serve" className="section-title">
            Prefer to check an agent yourself?
          </h2>
          <p className="mt-2 max-w-2xl text-[16px] text-ink/75">
            Every state publishes a free, official lookup of licensed agents and brokers. Use it to confirm anyone you
            are thinking of working with, or{" "}
            <a href={HUD_COUNSELOR_URL} target="_blank" rel="noopener noreferrer" className="text-link">
              find a HUD-approved housing counselor
            </a>{" "}
            for free, independent advice.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {states.map((state) => {
            const resource = getStateResource(state.code);
            if (!resource) return null;
            return (
              <li key={state.code} className="rounded-xl border border-line bg-white p-4">
                <p className="font-display font-bold">{state.name}</p>
                <p className="text-sm text-muted">{resource.agency}</p>
                <a href={resource.licenseLookupUrl} target="_blank" rel="noopener noreferrer" className="text-link mt-2 inline-block text-[15px]">
                  License lookup
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
