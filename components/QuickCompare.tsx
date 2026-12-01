"use client";

import Link from "next/link";
import type { Route } from "next";
import { useSearchParams } from "next/navigation";
import compareIndex from "@/lib/generated/compare-index.json";

/** [slug, city, state, all, housing, goods, utilities, other, medianRent, medianIncome, medianHomeValue] */
type Row = [string, string, string, number, number, number, number, number, number, number, number | null];
const ROWS = compareIndex as Row[];
const bySlug = new Map(ROWS.map((r) => [r[0], r]));

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const LEVELS: [string, number][] = [
  ["Overall prices", 3],
  ["Rent level", 4],
  ["Goods", 5],
  ["Utilities", 6],
  ["Other services", 7]
];

function change(a: number, b: number) {
  const p = Math.round(((b - a) / a) * 1000) / 10;
  if (Math.abs(p) < 0.5) return { text: "Same", cls: "text-muted" };
  return { text: `${p > 0 ? "+" : "−"}${Math.abs(p).toFixed(1)}%`, cls: p > 0 ? "text-pricier-ink" : "text-cheaper-ink" };
}

/**
 * Compares any two cities in the browser, from the same BEA and Census figures as the city pages.
 * The site is a static export, so only linked pairs have their own page; this covers every other pair.
 */
export function QuickCompare({ prebuilt }: { prebuilt: string[] }) {
  const params = useSearchParams();
  const a = bySlug.get(params.get("from") ?? "");
  const b = bySlug.get(params.get("to") ?? "");
  if (!a || !b || a[0] === b[0]) return null;
  const pair = `${a[0]}-vs-${b[0]}`;
  const overall = change(a[3], b[3]);
  const diff = Math.round(((b[3] - a[3]) / a[3]) * 1000) / 10;
  const overallWords = Math.abs(diff) < 0.5 ? "about the same as" : `${Math.abs(diff).toFixed(1)}% ${diff > 0 ? "higher than" : "lower than"}`;

  return (
    <section id="quick-compare" aria-labelledby="quick-compare-heading" className="scroll-mt-28 rounded-xl border border-line bg-white p-6 sm:p-8">
      <h2 id="quick-compare-heading" className="section-title">
        {a[1]}, {a[2]} vs {b[1]}, {b[2]}
      </h2>
      <p className="mt-2 text-[16px] text-ink/80">
        Overall prices in the {b[1]} metro are{" "}
        <strong className={overall.cls}>{overallWords}</strong> the {a[1]} metro. A
        $75,000 salary in {a[1]} buys about the same as {usd.format(Math.round((75000 * b[3]) / a[3] / 500) * 500)} in {b[1]}.
      </p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-[15px]">
          <thead className="border-b-2 border-ink text-sm">
            <tr>
              <th scope="col" className="py-3 pr-4 font-semibold">Measure</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">{a[1]}</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">{b[1]}</th>
              <th scope="col" className="py-3 pl-4 text-right font-semibold">Change</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {LEVELS.map(([label, i]) => {
              const c = change(a[i] as number, b[i] as number);
              return (
                <tr key={label}>
                  <th scope="row" className="py-3 pr-4 font-semibold">{label}</th>
                  <td className="px-4 py-3 text-right tabular-nums">{(a[i] as number).toFixed(1)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{(b[i] as number).toFixed(1)}</td>
                  <td className={`py-3 pl-4 text-right font-semibold ${c.cls}`}>{c.text}</td>
                </tr>
              );
            })}
            <tr>
              <th scope="row" className="py-3 pr-4 font-semibold">Median rent / month</th>
              <td className="px-4 py-3 text-right tabular-nums">{usd.format(a[8])}</td>
              <td className="px-4 py-3 text-right tabular-nums">{usd.format(b[8])}</td>
              <td className={`py-3 pl-4 text-right font-semibold ${change(a[8], b[8]).cls}`}>{change(a[8], b[8]).text}</td>
            </tr>
            <tr>
              <th scope="row" className="py-3 pr-4 font-semibold">Median household income</th>
              <td className="px-4 py-3 text-right tabular-nums">{usd.format(a[9])}</td>
              <td className="px-4 py-3 text-right tabular-nums">{usd.format(b[9])}</td>
              <td className="py-3 pl-4 text-right font-semibold text-muted">{change(a[9], b[9]).text}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted">
        Price levels: BEA Regional Price Parities 2024 (metro, US = 100). Rent and income: Census ACS 2020–2024 (city).
      </p>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
        {prebuilt.includes(pair) && (
          <Link href={`/compare/${pair}` as Route} className="text-link font-semibold">
            Full comparison with salary table
          </Link>
        )}
        <Link href={`/city/${a[0]}` as Route} className="text-link">
          {a[1]} details
        </Link>
        <Link href={`/city/${b[0]}` as Route} className="text-link">
          {b[1]} details
        </Link>
      </div>
    </section>
  );
}
