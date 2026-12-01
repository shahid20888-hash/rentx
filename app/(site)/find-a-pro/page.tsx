import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { getPhoto } from "@/lib/photos";
import { Suspense } from "react";
import { LeadForm } from "@/components/LeadForm";
import { buildMetadata } from "@/lib/seo";
import { getStates } from "@/lib/data";
import { HUD_COUNSELOR_URL, getStateResource } from "@/lib/stateResources";

export const metadata: Metadata = buildMetadata({
  title: "Get local help with your move",
  description:
    "Find agents near any US city on Google Maps, check their license with the official state lookup, and find free HUD-approved counselors. No paid listings.",
  path: "/find-a-pro/"
});

const steps = [
  {
    title: "Find agents near the city",
    text: "Every city page has a button that opens a Google Maps search for real estate agents in that city. The results come from Google, not RentX: we do not list, rank or recommend anyone, and no one pays to appear."
  },
  {
    title: "Check the license before you sign",
    text: "Each state runs a free, official lookup of licensed agents and brokers. The links below go straight to the state agency, so you can confirm a license and see any disciplinary record."
  },
  {
    title: "Get free, independent advice",
    text: "HUD-approved housing counselors help with renting, buying and budgeting, usually at little or no cost. They do not sell homes or earn commissions."
  },
  {
    title: "Still stuck? Ask us",
    text: "The form sends your message to RentX only, at support@rentx.us. We read it and reply by email with pointers to the official resources that fit your situation. We do not pass your details to agents, sell them, or charge for this."
  }
];

export default function FindAProPage() {
  const states = getStates();

  return (
    <div className="space-y-16">
      <PageHero
        photo={getPhoto("page-find-a-pro")}
        size="compact"
        eyebrow="Local help"
        title="Get local help with your move"
        lead="Numbers get you to a shortlist. For the next step, here is how to find a licensed agent, check them with the state, and get free independent advice. RentX has no paid listings or referral partners."
      />
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <div className="space-y-8">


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
          RentX earns money only from Google AdSense ads, never from agents or referrals. See our{" "}
          <a href="/advertising-disclosure/" className="text-link">
            advertising disclosure
          </a>
          .
        </p>
      </div>

      {/* Static page: the form reads ?city= in the browser. */}
      <Suspense fallback={<LeadForm />}>
        <LeadForm cityFromQuery />
      </Suspense>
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
