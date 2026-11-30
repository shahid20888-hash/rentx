import type { Metadata } from "next";
import { getStates } from "@/lib/data";
import { StateCard } from "@/components/StateCard";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "States",
  description: "Browse US states and explore local cost-of-living trends.",
  path: "/states/"
});

export default function StatesPage() {
  const states = getStates();

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Explore cost of living by state
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">
          Start with a state to see how housing, everyday expenses, and healthcare compare to the
          national average. From there you can drill into specific cities.
        </p>
      </header>

      <section aria-label="States" className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {states.map((state) => (
          <StateCard
            key={state.slug}
            name={state.name}
            code={state.code}
            slug={state.slug}
            summary={`Cost of living overview for ${state.name} including major metro areas.`}
          />
        ))}
      </section>
    </div>
  );
}

