import Link from "next/link";
import type { Route } from "next";
import { NAIC_YEAR, US_RENTERS_PREMIUM } from "@/lib/insurance";

const GUIDES = [
  {
    href: "/insights/salary-comparison-by-city/",
    label: "Salary comparison by city",
    note: "What your pay is worth in the 30 largest metros, with a calculator."
  },
  {
    href: "/insights/property-taxes-by-state/",
    label: "Property taxes by state",
    note: "The median bill and the share of home value in every state, from Census data."
  },
  {
    href: "/insights/renters-insurance-by-state/",
    label: "Average renters insurance cost by state",
    note: `$${US_RENTERS_PREMIUM} a year across the US in ${NAIC_YEAR}, per the NAIC. See your state.`
  }
];

/** Three most-used reference articles, linked from the homepage and the compare hub. */
export function PopularGuides({ level = "h2" }: { level?: "h2" | "h3" }) {
  const Heading = level;
  return (
    <section aria-labelledby="popular-guides-heading">
      <Heading id="popular-guides-heading" className={level === "h2" ? "section-title" : "font-display text-2xl font-semibold"}>
        Popular guides
      </Heading>
      <ul className="mt-5 grid gap-3 md:grid-cols-3">
        {GUIDES.map((g) => (
          <li key={g.href}>
            <Link
              href={g.href as Route}
              className="flex h-full flex-col rounded-xl border border-line bg-white p-4 no-underline transition-colors hover:border-sign"
            >
              <span className="font-semibold text-ink">{g.label}</span>
              <span className="mt-1 text-sm text-muted">{g.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
