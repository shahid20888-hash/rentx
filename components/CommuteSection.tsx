import articleData from "@/lib/generated/article-data.json";
import type { City, State } from "@/lib/data";
import { US_ACS } from "@/lib/data";

type Bands = { workers: number; under15: number; from15to29: number; from30to44: number; from45to59: number; over60: number };
type CommuteFacts = { us: Bands; states: Record<string, Bands>; metros: Record<string, Bands> };
const COMMUTE = (articleData as unknown as { facts: { commuteBands: CommuteFacts } }).facts.commuteBands;

const ROWS: { key: keyof Omit<Bands, "workers">; label: string }[] = [
  { key: "under15", label: "Under 15 minutes" },
  { key: "from15to29", label: "15 to 29 minutes" },
  { key: "from30to44", label: "30 to 44 minutes" },
  { key: "from45to59", label: "45 to 59 minutes" },
  { key: "over60", label: "60 minutes or more" }
];

/**
 * How long workers in the city's metro area travel to work, against the state and the US,
 * from ACS 2020–2024 tables B08303 (time bands) and B08013 (mean travel time).
 */
export function CommuteSection({ city, state, shortMetro }: { city: City; state?: State; shortMetro: string }) {
  const metro = COMMUTE.metros[city.metro.code];
  if (!metro) return null;
  const st = state ? COMMUTE.states[state.code] : undefined;
  const mean = city.metro.acs.meanCommuteMinutes;
  const stateMean = state?.acs.meanCommuteMinutes;
  const usMean = US_ACS.meanCommuteMinutes;
  const longShare = +(metro.from45to59 + metro.over60).toFixed(1);
  const usLong = +(COMMUTE.us.from45to59 + COMMUTE.us.over60).toFixed(1);
  const cols = [
    { label: `${shortMetro} metro`, b: metro, mean },
    ...(st && state ? [{ label: state.name, b: st, mean: stateMean }] : []),
    { label: "United States", b: COMMUTE.us, mean: usMean }
  ];

  return (
    <section aria-labelledby="commute-heading" className="rounded-xl border border-line bg-white p-6 sm:p-8">
      <h2 id="commute-heading" className="section-title">
        Commute times in the {shortMetro} area
      </h2>
      <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink/80">
        {mean != null && usMean != null
          ? `For people living in and around ${city.cityName}, workers in the ${city.metro.name} metro area who travel to a job spend an average of ${mean.toFixed(1)} minutes getting there, against ${usMean.toFixed(1)} minutes nationally. `
          : ""}
        {`${metro.under15}% of them get to work in under 15 minutes, and ${longShare}% travel 45 minutes or more (US: ${usLong}%).`}
      </p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-[15px]">
          <caption className="sr-only">Share of workers by one-way travel time to work</caption>
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 pr-3 font-semibold">
                One-way travel time
              </th>
              {cols.map((c) => (
                <th key={c.label} scope="col" className="px-3 py-2 text-right font-semibold">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ROWS.map((r) => (
              <tr key={r.key}>
                <th scope="row" className="py-2 pr-3 font-medium">
                  {r.label}
                </th>
                {cols.map((c) => (
                  <td key={c.label} className="px-3 py-2 text-right tabular-nums">
                    {c.b[r.key].toFixed(1)}%
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className="py-2 pr-3 font-semibold">
                Average, minutes
              </th>
              {cols.map((c) => (
                <td key={c.label} className="px-3 py-2 text-right font-semibold tabular-nums">
                  {c.mean != null ? c.mean.toFixed(1) : "No data"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Source: Census Bureau, American Community Survey 5-year estimates 2020–2024, tables B08303 (travel time to work) and B08013
        (aggregate travel time). Workers 16 and over who do not work from home; the metro figures cover the whole {city.metro.name} metropolitan
        area, not only {city.cityName}.
      </p>
    </section>
  );
}
