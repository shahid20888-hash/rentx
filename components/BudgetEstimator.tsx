"use client";

import { useMemo, useState } from "react";
import { BubbleCard } from "./BubbleCard";

export type BudgetOrigin = {
  id: string;
  label: string;
  /** BEA all-items price parity. */
  all: number;
  /** BEA housing (rents) price parity. */
  housing: number;
};

type BudgetEstimatorProps = {
  placeName: string;
  destination: { all: number; housing: number };
  origins: BudgetOrigin[];
  defaultOriginId?: string;
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function parse(value: string) {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Scales the visitor's own budget by the ratio of BEA price parities.
 * Rent moves with the housing (rents) parity; everything else with the all-items parity.
 * No invented baseline budget: the only dollar inputs are the visitor's.
 */
export function BudgetEstimator({ placeName, destination, origins, defaultOriginId }: BudgetEstimatorProps) {
  const [originId, setOriginId] = useState(defaultOriginId ?? origins[0]?.id ?? "");
  const [rent, setRent] = useState("1500");
  const [other, setOther] = useState("2500");

  const origin = origins.find((o) => o.id === originId) ?? origins[0];

  const result = useMemo(() => {
    if (!origin) return null;
    const r = parse(rent);
    const o = parse(other);
    const newRent = r * (destination.housing / origin.housing);
    const newOther = o * (destination.all / origin.all);
    return { now: r + o, newRent, newOther, total: newRent + newOther };
  }, [origin, rent, other, destination]);

  const diff = result ? result.total - result.now : 0;

  return (
    <BubbleCard as="section" aria-labelledby="budget-heading" className="space-y-5 p-6 sm:p-7">
      <header className="space-y-1">
        <h2 id="budget-heading" className="font-display text-xl font-bold">
          Translate your budget to {placeName}
        </h2>
        <p className="text-[15px] text-ink/75">
          Enter what you spend now. We scale rent by the difference in rent levels and everything else by the
          difference in overall prices.
        </p>
      </header>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink" htmlFor="origin-select">
            Where you live now
          </label>
          <select id="origin-select" value={originId} onChange={(e) => setOriginId(e.target.value)} className="field">
            {origins.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-ink" htmlFor="rent-input">
              Monthly rent now
            </label>
            <input id="rent-input" type="number" inputMode="numeric" min="0" step="50" value={rent} onChange={(e) => setRent(e.target.value)} className="field" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-ink" htmlFor="other-input">
              Other monthly spending
            </label>
            <input id="other-input" type="number" inputMode="numeric" min="0" step="50" value={other} onChange={(e) => setOther(e.target.value)} className="field" />
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-2 rounded-xl bg-paper p-5" aria-live="polite">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-ink/80">Comparable rent</p>
            <p className="font-display text-lg font-bold text-ink">{usd.format(result.newRent)}</p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-ink/80">Other spending</p>
            <p className="font-display text-lg font-bold text-ink">{usd.format(result.newOther)}</p>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-line pt-2">
            <p className="text-[15px] font-semibold text-ink">Monthly total</p>
            <p className="font-display text-2xl font-extrabold text-ink">{usd.format(result.total)}</p>
          </div>
          <p className={`text-sm font-semibold ${diff > 0 ? "text-pricier-ink" : "text-cheaper-ink"}`}>
            {Math.abs(diff) < 1
              ? "About the same as now."
              : `${usd.format(Math.abs(diff))} a month ${diff > 0 ? "more" : "less"} than now.`}
          </p>
        </div>
      )}
      <p className="text-xs leading-relaxed text-muted">
        Uses BEA Regional Price Parities. A planning estimate, not a quote: it ignores taxes and assumes you buy the
        same kind of things in both places.
      </p>
    </BubbleCard>
  );
}
