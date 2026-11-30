import type { CityCostIndices } from "@/lib/data";
import { BubbleCard } from "./BubbleCard";
import { IndexMeter, indexSentence } from "./IndexMeter";

type CostBreakdownTableProps = {
  indices: CityCostIndices;
  compareTo?: { name: string; indices: CityCostIndices };
  name?: string;
};

export const COST_ROWS = [
  { label: "Overall", key: "overall", note: "Blended across all categories" },
  { label: "Rent", key: "rent", note: "Typical monthly rent for comparable housing" },
  { label: "Home prices", key: "homePrice", note: "Typical purchase prices" },
  { label: "Utilities", key: "utilities", note: "Electricity, gas, water and internet" },
  { label: "Groceries", key: "groceries", note: "Everyday food and household items" },
  { label: "Transportation", key: "transport", note: "Fuel, transit passes and car costs" },
  { label: "Healthcare", key: "healthcare", note: "Routine care and insurance" }
] as const;

export function CostBreakdownTable({ indices }: CostBreakdownTableProps) {
  return (
    <BubbleCard as="section" aria-labelledby="breakdown-heading" className="p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="breakdown-heading" className="section-title">
          Cost breakdown by category
        </h2>
        <p className="flex items-center gap-2 text-sm text-muted">
          <span aria-hidden="true" className="inline-block h-3 w-px bg-ink" />
          US average = 100
        </p>
      </div>

      <ul className="mt-6 divide-y divide-line">
        {COST_ROWS.map((row) => {
          const value = indices[row.key];
          return (
            <li key={row.key} className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[180px_minmax(0,1fr)_56px] sm:items-center">
              <div>
                <p className="font-semibold text-ink">{row.label}</p>
                <p className="text-sm text-muted">{row.note}</p>
              </div>
              <div className="pt-1">
                <IndexMeter value={value} label={row.label} />
                <p className="mt-3 text-xs text-muted sm:hidden">{indexSentence(value)}</p>
              </div>
              <p className="font-display text-2xl font-extrabold text-ink sm:text-right">{value}</p>
            </li>
          );
        })}
      </ul>
    </BubbleCard>
  );
}
