import { STATES } from "@/lib/data";
import { STATE_RESOURCES } from "@/lib/stateResources";

/** Every state's official real estate license lookup, from lib/stateResources.ts. */
export function LicenseLookupTable() {
  return (
    <figure className="not-prose my-8">
      <figcaption className="mb-3 font-display text-base font-bold text-ink">Official license lookups, by state</figcaption>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[480px] text-left text-[15px]">
          <thead className="border-b border-line bg-paper text-sm text-muted">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-semibold">State</th>
              <th scope="col" className="px-3 py-2.5 font-semibold">Licensing agency</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {STATES.map((s) => {
              const r = STATE_RESOURCES[s.code];
              if (!r) return null;
              return (
                <tr key={s.code}>
                  <th scope="row" className="px-3 py-2 font-semibold">{s.name}</th>
                  <td className="px-3 py-2">
                    <a href={r.licenseLookupUrl} target="_blank" rel="noopener noreferrer" className="text-link">
                      {r.agency}
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-muted">Links checked November 30, 2026. Agencies sometimes move their search pages; if a link fails, search for the agency name.</p>
    </figure>
  );
}
