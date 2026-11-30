import type { AcsFigures } from "@/lib/data";
import { priceToRent, rentShareOfIncome, usd } from "@/lib/metrics";
import { SourceNote } from "./SourceNote";

type Row = { label: string; acs: AcsFigures; highlight?: boolean };

/** Census ACS dollar figures for a place next to its comparison areas. */
export function DollarTable({ title, rows, caption }: { title: string; rows: Row[]; caption?: string }) {
  return (
    <section aria-labelledby="dollars-heading" className="rounded-xl border border-line bg-white p-6 sm:p-8">
      <h2 id="dollars-heading" className="section-title">
        {title}
      </h2>
      {caption && <p className="mt-2 max-w-2xl text-[15px] text-ink/75">{caption}</p>}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[15px]">
          <thead className="border-b-2 border-ink text-sm">
            <tr>
              <th scope="col" className="py-3 pr-4 font-semibold">Area</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Median rent / month</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Median home value</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Median household income</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Rent as share of income</th>
              <th scope="col" className="py-3 pl-3 text-right font-semibold">Price-to-rent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => {
              const ptr = priceToRent(r.acs);
              return (
                <tr key={r.label} className={r.highlight ? "bg-sign-soft/60" : undefined}>
                  <th scope="row" className="py-3 pr-4 font-semibold">{r.label}</th>
                  <td className="px-3 py-3 text-right tabular-nums">{usd.format(r.acs.medianRent)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{r.acs.medianHomeValue ? usd.format(r.acs.medianHomeValue) : "n/a"}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{usd.format(r.acs.medianIncome)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{Math.round(rentShareOfIncome(r.acs) * 100)}%</td>
                  <td className="py-3 pl-3 text-right tabular-nums">{ptr ? ptr.toFixed(1) : "n/a"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <SourceNote
        sources={["acs"]}
        className="mt-4"
        note="Rent share = median rent × 12 ÷ median household income. Price-to-rent = median home value ÷ (median rent × 12)."
      />
    </section>
  );
}
