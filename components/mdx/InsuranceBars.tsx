import Link from "next/link";
import type { Route } from "next";
import articleData from "@/lib/generated/article-data.json";
import { STATES } from "@/lib/data";

type InsuranceFacts = { year: number; sourceUrl: string; us: number; all: Record<string, number> };
const INS = (articleData as unknown as { facts: { insurance: InsuranceFacts } }).facts.insurance;

/**
 * Horizontal bars of the NAIC average renters premium for every state, most expensive first,
 * with the US average marked. Plain HTML and CSS: every value is also written as text.
 */
export function InsuranceBars() {
  const rows = STATES.filter((s) => INS.all[s.slug] !== undefined)
    .map((s) => ({ slug: s.slug, name: s.name, value: INS.all[s.slug] }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  const max = Math.max(...rows.map((r) => r.value));
  const usPct = (INS.us / max) * 100;

  return (
    <figure className="not-prose my-8 rounded-xl border border-line bg-white p-5">
      <figcaption className="font-display text-base font-bold text-ink">Average renters insurance premium per year, {INS.year}</figcaption>
      <p className="mt-1 text-sm text-muted">
        Most expensive first. The dark line marks the US average of ${INS.us}.
      </p>
      <ol className="mt-4 space-y-1.5">
        {rows.map((r) => (
          <li key={r.slug} className="grid grid-cols-[7.5rem_minmax(0,1fr)_3rem] items-center gap-2 text-[13px] sm:grid-cols-[9rem_minmax(0,1fr)_3.5rem]">
            <Link href={`/state/${r.slug}/` as Route} className="truncate text-ink no-underline hover:text-brand">
              {r.name}
            </Link>
            <span className="relative block h-3 rounded-full bg-mist">
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 rounded-full ${r.value > INS.us ? "bg-amber" : "bg-sign"}`}
                style={{ width: `${(r.value / max) * 100}%` }}
              />
              <span aria-hidden="true" className="absolute -inset-y-0.5 w-0.5 bg-ink" style={{ left: `${usPct}%` }} />
            </span>
            <span className="text-right font-semibold tabular-nums text-ink">${r.value}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Source:{" "}
        <a href={INS.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          NAIC Homeowners Insurance Report, Data for {INS.year}
        </a>{" "}
        (July 2026), Table 5.
      </p>
    </figure>
  );
}
