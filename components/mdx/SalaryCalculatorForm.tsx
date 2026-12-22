"use client";

import Link from "next/link";
import type { Route } from "next";
import { useState } from "react";

type Metro = { slug: string; city: string; all: number };

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const MAX_SALARY = 10_000_000;

/** Reads "85000", "85,000" or "$85,000"; null when it is not a salary above zero. */
function parseSalary(value: string): number | null {
  const cleaned = value.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d*)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return n > 0 && n <= MAX_SALARY ? n : null;
}

/**
 * Equivalent salary = salary × (destination RPP ÷ origin RPP). Runs entirely in the browser: nothing is
 * sent or stored. The result box has a fixed minimum height so changing an input never moves the page.
 */
export function SalaryCalculatorForm({ metros, pairs, year }: { metros: Metro[]; pairs: string[]; year: number }) {
  const [salary, setSalary] = useState("100,000");
  const [fromSlug, setFromSlug] = useState("san-francisco-ca");
  const [toSlug, setToSlug] = useState("austin-tx");

  const from = metros.find((m) => m.slug === fromSlug) ?? metros[0];
  const to = metros.find((m) => m.slug === toSlug) ?? metros[1];
  const amount = parseSalary(salary);
  const equivalent = amount === null ? null : (amount * to.all) / from.all;
  const diff = Math.round((to.all / from.all - 1) * 1000) / 10;
  const pair = [`${from.slug}-vs-${to.slug}`, `${to.slug}-vs-${from.slug}`].find((p) => pairs.includes(p));

  const options = metros.map((m) => (
    <option key={m.slug} value={m.slug}>
      {m.city}
    </option>
  ));

  return (
    <section aria-label="Salary comparison calculator" className="not-prose my-8 rounded-card border border-line bg-white p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="salary-amount" className="block text-sm font-semibold text-ink">
            Your salary (per year)
          </label>
          <input
            id="salary-amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            onBlur={() => amount !== null && setSalary(Math.round(amount).toLocaleString("en-US"))}
            aria-invalid={amount === null}
            aria-describedby="salary-result"
            className="field"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="salary-from" className="block text-sm font-semibold text-ink">
            Metro you earn it in
          </label>
          <select id="salary-from" value={from.slug} onChange={(e) => setFromSlug(e.target.value)} className="field">
            {options}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="salary-to" className="block text-sm font-semibold text-ink">
            Metro to compare
          </label>
          <select id="salary-to" value={to.slug} onChange={(e) => setToSlug(e.target.value)} className="field">
            {options}
          </select>
        </div>
      </div>

      <div id="salary-result" aria-live="polite" className="mt-5 min-h-[224px] rounded-xl bg-paper p-5 sm:min-h-[196px]">
        {amount === null || equivalent === null ? (
          <div className="text-[15px] font-semibold text-ink">Enter a yearly salary above $0, up to $10,000,000, for example 85,000.</div>
        ) : from.slug === to.slug ? (
          <div className="text-[15px] font-semibold text-ink">Choose two different metros to compare.</div>
        ) : (
          <>
            <div className="text-[15px] text-ink/80">Equivalent salary in {to.city}</div>
            <div className="mt-1 font-display text-3xl font-extrabold text-ink sm:text-4xl">{usd.format(equivalent)}</div>
            <div className="mt-2 text-[15px] leading-relaxed text-ink/80">
              {diff === 0 ? (
                <>The same as {usd.format(amount)} in {from.city}: the two price levels are equal or nearly equal.</>
              ) : (
                <>
                  <strong className={diff > 0 ? "text-pricier-ink" : "text-cheaper-ink"}>
                    {Math.abs(diff).toFixed(1)}% {diff > 0 ? "more" : "less"}
                  </strong>{" "}
                  than {usd.format(amount)} in {from.city}, for the same buying power before taxes.
                </>
              )}
            </div>
            <div className="mt-2 min-h-6 text-[15px] leading-6">
              {pair && (
                <Link href={`/compare/${pair}/` as Route} className="text-link font-semibold">
                  Compare these cities
                </Link>
              )}
            </div>
          </>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={() => {
            setFromSlug(to.slug);
            setToSlug(from.slug);
          }}
          className="press inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand"
        >
          Swap metros
        </button>
        <div className="text-sm text-muted">BEA Regional Price Parities, {year}. Runs in your browser; nothing is sent or saved.</div>
      </div>
    </section>
  );
}
