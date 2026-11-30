import type { PriceParities } from "@/lib/data";
import { LATEST_RPP_YEAR } from "@/lib/data";
import { BubbleCard } from "./BubbleCard";
import { IndexMeter, indexSentence } from "./IndexMeter";
import { SourceNote } from "./SourceNote";

type CostBreakdownTableProps = {
  rpp: PriceParities;
  /** Whose prices these are, e.g. "the Denver metro area". */
  placeLabel: string;
};

/** The five price levels BEA publishes for every state and metro area. */
export const COST_ROWS = [
  { label: "Overall", key: "all", note: "Everything in BEA's basket of goods and services" },
  { label: "Housing (rents)", key: "housing", note: "Rents paid for comparable homes" },
  { label: "Goods", key: "goods", note: "Food, apparel, fuel, household and other goods" },
  { label: "Utilities", key: "utilities", note: "Electricity, gas, water and sanitation" },
  { label: "Other services", key: "otherServices", note: "Medical, transport, recreation, education and more" }
] as const satisfies readonly { label: string; key: keyof PriceParities; note: string }[];

export function CostBreakdownTable({ rpp, placeLabel }: CostBreakdownTableProps) {
  return (
    <BubbleCard as="section" aria-labelledby="breakdown-heading" className="p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="breakdown-heading" className="section-title">
          Price levels by category
        </h2>
        <p className="flex items-center gap-2 text-sm text-muted">
          <span aria-hidden="true" className="inline-block h-3 w-px bg-ink" />
          US average = 100
        </p>
      </div>
      <p className="mt-2 text-[15px] text-ink/75">
        Prices in {placeLabel} in {LATEST_RPP_YEAR}, compared with the national average.
      </p>

      <ul className="mt-4 divide-y divide-line">
        {COST_ROWS.map((row) => {
          const value = rpp[row.key];
          return (
            <li key={row.key} className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[180px_minmax(0,1fr)_64px] sm:items-center">
              <div>
                <p className="font-semibold text-ink">{row.label}</p>
                <p className="text-sm text-muted">{row.note}</p>
              </div>
              <div className="pt-1">
                <IndexMeter value={value} label={row.label} />
                <p className="mt-3 text-xs text-muted sm:hidden">{indexSentence(value)}</p>
              </div>
              <p className="font-display text-2xl font-extrabold text-ink sm:text-right">{value.toFixed(1)}</p>
            </li>
          );
        })}
      </ul>
      <SourceNote sources={["bea"]} className="mt-4 border-t border-line pt-4" />
    </BubbleCard>
  );
}
