import type { Metadata } from "next";
import Link from "next/link";
import { getCities } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { CompareWidget } from "@/components/CompareWidget";

export const metadata: Metadata = buildMetadata({
  title: "Compare the cost of living between two cities",
  description:
    "Pick any two US cities and compare rent, home prices, groceries, utilities, transport and healthcare side by side, plus the salary you would need.",
  path: "/compare/"
});

export default function ComparePage() {
  const cities = getCities();

  // Popular moves: each city paired with the other cities in the same state, then a few cross-country pairs.
  const sameState = cities.flatMap((city) =>
    cities
      .filter((other) => other.stateSlug === city.stateSlug && other.slug > city.slug)
      .map((other) => ({ from: city, to: other }))
  );
  const byIndex = [...cities].sort((a, b) => b.indices.overall - a.indices.overall);
  const crossCountry = byIndex.slice(0, 5).map((pricey, i) => ({
    from: pricey,
    to: byIndex[byIndex.length - 1 - i]
  }));

  const groups = [
    {
      title: "Moves within the same state",
      text: "Staying in-state? See how much a different city changes your budget.",
      pairs: sameState
    },
    {
      title: "From expensive to affordable",
      text: "The biggest savings in our data come from moving out of the priciest metros.",
      pairs: crossCountry
    }
  ];

  return (
    <div className="space-y-14">
      <header className="space-y-4">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Compare two cities
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">
          Every comparison shows seven cost categories side by side, the percentage change for each, and the salary you
          would need in the new city to keep the same lifestyle.
        </p>
      </header>

      <CompareWidget cities={cities} />

      {groups.map((group) => (
        <section key={group.title} className="space-y-5">
          <div>
            <h2 className="section-title">{group.title}</h2>
            <p className="mt-1 text-[16px] text-ink/75">{group.text}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.pairs.map(({ from, to }) => {
              const pct = Math.round(((to.indices.overall - from.indices.overall) / from.indices.overall) * 100);
              return (
                <li key={`${from.slug}-${to.slug}`}>
                  <Link
                    href={`/compare/${from.slug}-vs-${to.slug}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-line bg-white p-4 no-underline transition-colors hover:border-sign"
                  >
                    <span className="font-semibold text-ink">
                      {from.cityName} to {to.cityName}
                    </span>
                    <span
                      className={`shrink-0 rounded-md px-2 py-1 text-sm font-bold ${
                        pct > 0 ? "bg-amber-soft text-amber-ink" : pct < 0 ? "bg-sign-soft text-sign" : "bg-paper text-muted"
                      }`}
                    >
                      {pct === 0 ? "Same" : `${pct > 0 ? "+" : "−"}${Math.abs(pct)}%`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
