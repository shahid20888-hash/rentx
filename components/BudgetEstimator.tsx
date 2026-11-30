"use client";

import { useMemo, useState } from "react";
import { BubbleCard } from "./BubbleCard";

type BudgetEstimatorProps = {
  cityName: string;
  stateCode: string;
  overallIndex: number;
};

const BASELINE_BY_HOUSEHOLD: Record<1 | 2 | 4, number> = {
  1: 2400,
  2: 3900,
  4: 6200
};

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

export function BudgetEstimator({ cityName, stateCode, overallIndex }: BudgetEstimatorProps) {
  const [monthlyIncome, setMonthlyIncome] = useState<string>("7000");
  const [householdSize, setHouseholdSize] = useState<1 | 2 | 4>(2);

  const parsedIncome = Number.parseFloat(monthlyIncome);
  const income = Number.isFinite(parsedIncome) && parsedIncome > 0 ? parsedIncome : 0;
  const baseline = BASELINE_BY_HOUSEHOLD[householdSize] ?? BASELINE_BY_HOUSEHOLD[2];

  const estimatedCost = useMemo(() => {
    const safeIndex = Number.isFinite(overallIndex) && overallIndex > 0 ? overallIndex : 100;
    return Math.round((baseline * safeIndex) / 100);
  }, [baseline, overallIndex]);

  const remaining = Math.round(income - estimatedCost);

  return (
    <BubbleCard
      as="section"
      aria-label="Budget estimator"
      className="space-y-5 p-6 sm:p-7"
    >
      <header className="space-y-1">
        <h2 className="font-display text-xl font-bold">Budget estimator</h2>
        <p className="text-[15px] text-ink/75">
          Estimate monthly costs in {cityName}, {stateCode} using the overall index of {overallIndex}.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink" htmlFor="income-input">
            Monthly income
          </label>
          <input
            id="income-input"
            type="number"
            min="0"
            step="100"
            value={monthlyIncome}
            onChange={(event) => setMonthlyIncome(event.target.value)}
            className="field"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-ink" htmlFor="household-input">
            Household size
          </label>
          <select
            id="household-input"
            value={householdSize}
            onChange={(event) => setHouseholdSize(Number(event.target.value) as 1 | 2 | 4)}
            className="field"
          >
            <option value={1}>1 person</option>
            <option value={2}>2 people</option>
            <option value={4}>4 people</option>
          </select>
        </div>
      </div>

      <div className="space-y-2 rounded-xl bg-paper p-5">
        <div className="flex items-center justify-between">
          <p className="text-[15px] font-semibold text-ink/80">Estimated monthly cost</p>
          <p className="font-display text-2xl font-extrabold text-ink">{usd.format(estimatedCost)}</p>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-[15px] font-semibold text-ink/80">Remaining amount</p>
          <p className={`font-display text-2xl font-extrabold ${remaining >= 0 ? "text-sign" : "text-amber-ink"}`}>
            {usd.format(remaining)}
          </p>
        </div>
      </div>
    </BubbleCard>
  );
}
