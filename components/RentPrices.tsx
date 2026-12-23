import type { City } from "@/lib/data";
import { US_ACS } from "@/lib/data";
import { pctDiff, usd } from "@/lib/metrics";
import { SourceNote } from "./SourceNote";

const BEDROOMS = ["Studio", "1 bedroom", "2 bedrooms", "3 bedrooms", "4 bedrooms"];

/** "{City} rent prices": the Census median next to HUD's Fair Market Rent for each home size. */
export function RentPrices({ city }: { city: City }) {
  const fmr = city.fmr;
  if (!fmr) return null;
  const local = city.cityAcs ?? city.metro.acs;
  const gap = pctDiff(local.medianRent, US_ACS.medianRent);
  // "Seattle-Bellevue, WA HUD Metro FMR Area" -> "Seattle-Bellevue, WA"
  const area = fmr.area.replace(/\s+(HUD Metro FMR Area|MSA)$/, "").replace(/--/g, "-");

  return (
    <section aria-labelledby="rent-prices-heading" className="rounded-xl border border-line bg-white p-6 sm:p-8">
      <h2 id="rent-prices-heading" className="section-title">
        {city.cityName} rent prices
      </h2>
      <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
        The median gross rent in {city.cityName} is <strong className="text-ink">{usd.format(local.medianRent)} a month</strong> (Census ACS
        2020–2024), {gap === 0 ? "the same as" : `${Math.abs(gap)}% ${gap > 0 ? "above" : "below"}`} the US median. For someone moving now, HUD&apos;s Fair
        Market Rent is a closer guide: {usd.format(fmr.rents[2])} for a two-bedroom home in the {area} area in fiscal year {fmr.year}.
      </p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[300px] max-w-xl text-left text-[15px]">
          <caption className="sr-only">
            HUD Fair Market Rents by number of bedrooms, {area}, fiscal year {fmr.year}
          </caption>
          <thead className="border-b-2 border-ink text-sm">
            <tr>
              <th scope="col" className="py-3 pr-4 font-semibold">Home size</th>
              <th scope="col" className="py-3 pl-3 text-right font-semibold">Fair Market Rent / month</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {BEDROOMS.map((label, i) => (
              <tr key={label}>
                <th scope="row" className="py-3 pr-4 font-semibold">{label}</th>
                <td className="py-3 pl-3 text-right tabular-nums">{usd.format(fmr.rents[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SourceNote
        sources={["hud", "acs"]}
        className="mt-4"
        note={`Fair Market Rents for ${city.cityName} are set for the whole ${area} area, include basic utilities and usually sit at the 40th percentile of what recent movers pay${
          fmr.year === 2026 ? "; HUD kept the fiscal year 2026 rents in effect here while it reviews the 2027 ones" : ""
        }.`}
      />
    </section>
  );
}
