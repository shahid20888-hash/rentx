import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { getPhoto } from "@/lib/photos";
import Link from "next/link";
import { ACS_PERIOD, CITIES, LATEST_RPP_YEAR, STATES, US_ACS } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { ACS_TABLE_URLS, SOURCES } from "@/lib/sources";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { usd } from "@/lib/metrics";

export const metadata: Metadata = buildMetadata({
  title: "Methodology: where RentX numbers come from",
  description: `Every RentX figure comes from BEA Regional Price Parities (${LATEST_RPP_YEAR}), the Census ACS (${ACS_PERIOD}) or HUD Fair Market Rents. Sources and limits explained.`,
  path: "/methodology/"
});

const sectionCls = "space-y-3";
const h2Cls = "font-display text-2xl font-bold text-ink";
const pCls = "text-[17px] leading-[1.75] text-ink/85";

export default function MethodologyPage() {
  return (
    <div className="space-y-10">
      <PageHero
        photo={getPhoto("page-methodology")}
        size="compact"
        breadcrumbs={
          <div className="mb-5">
            <Breadcrumbs tone="dark" items={[{ label: "Home", href: "/" }, { label: "Methodology" }]} />
          </div>
        }
        eyebrow="Last updated: December 23, 2026 · Data rebuilt from source files the same day"
        title="Methodology"
        lead="Every number on RentX is either published by a US federal statistical agency or calculated from those published figures with a formula shown on this page. We do not survey prices ourselves and we do not estimate missing values."
      />

      <div className="max-w-prose space-y-10">
        <section className={sectionCls} aria-labelledby="m-sources">
          <h2 id="m-sources" className={h2Cls}>
            Sources
          </h2>
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead className="border-b border-line bg-paper text-sm text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Source</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Period</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Used for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line align-top">
                {Object.values(SOURCES).map((s) => (
                  <tr key={s.key}>
                    <td className="px-4 py-3">
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-link">
                        {s.name}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-ink/80">{s.period}</td>
                    <td className="px-4 py-3 text-ink/80">{s.usedFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={pCls}>
            The raw files are kept in the <code>data/raw/</code> folder of the site&apos;s source code and converted by a
            script, so the published numbers can be traced back to the exact agency file.
          </p>
        </section>

        <section className={sectionCls} aria-labelledby="m-rpp">
          <h2 id="m-rpp" className={h2Cls}>
            Price levels: BEA Regional Price Parities
          </h2>
          <p className={pCls}>
            The price levels on city and state pages are the Bureau of Economic Analysis&apos;s Regional Price Parities
            (RPPs) for {LATEST_RPP_YEAR}. An RPP compares the price of the same mix of goods and services across places
            in a single year, with the national average set to 100. BEA builds them from consumer price quotes collected
            for the Consumer Price Index and from rents reported in the American Community Survey.
          </p>
          <p className={pCls}>BEA publishes five RPPs for every state and metro area, and RentX shows all five:</p>
          <ul className="list-disc space-y-2 pl-6 text-[17px] leading-[1.7] text-ink/85">
            <li>
              <strong>Overall (all items)</strong>: everything in the basket. This is the number used for rankings.
            </li>
            <li>
              <strong>Housing (rents)</strong>: BEA estimates housing price levels from rents for tenant-occupied homes.
            </li>
            <li>
              <strong>Goods</strong>: durable and nondurable goods such as food, apparel, fuel and household items.
            </li>
            <li>
              <strong>Utilities</strong>: water supply and sanitation, electricity and gas.
            </li>
            <li>
              <strong>Other services</strong>: all services except rents, including medical care, transportation services,
              recreation and education.
            </li>
          </ul>
          <p className={pCls}>
            BEA does not publish separate price levels for groceries, healthcare or transportation, so RentX does not show
            them. Earlier versions of this site did; those figures were removed.
          </p>
        </section>

        <section className={sectionCls} aria-labelledby="m-acs">
          <h2 id="m-acs" className={h2Cls}>
            Rent, home values, income and more: Census ACS
          </h2>
          <p className={pCls}>
            Dollar figures come from the American Community Survey 5-year estimates for {ACS_PERIOD}, expressed in 2024
            dollars. Five-year estimates pool five years of responses, which makes them reliable for cities and metro
            areas of every size but means they lag the current market.
          </p>
          <ul className="list-disc space-y-2 pl-6 text-[17px] leading-[1.7] text-ink/85">
            <li>
              <a href={ACS_TABLE_URLS.rent} target="_blank" rel="noopener noreferrer" className="text-link">
                Median gross rent (B25064)
              </a>
              : contract rent plus utilities and fuels the renter pays, across all occupied rental units, not just newly
              listed ones. US median: {usd.format(US_ACS.medianRent)} a month.
            </li>
            <li>
              <a href={ACS_TABLE_URLS.homeValue} target="_blank" rel="noopener noreferrer" className="text-link">
                Median home value (B25077)
              </a>
              : owners&apos; own estimate of what their home would sell for. US median: {usd.format(US_ACS.medianHomeValue ?? 0)}.
            </li>
            <li>
              <a href={ACS_TABLE_URLS.income} target="_blank" rel="noopener noreferrer" className="text-link">
                Median household income (B19013)
              </a>
              : income before taxes. US median: {usd.format(US_ACS.medianIncome)} a year.
            </li>
            <li>
              <a href={ACS_TABLE_URLS.taxes} target="_blank" rel="noopener noreferrer" className="text-link">
                Median real estate taxes paid (B25103)
              </a>
              : what owners report paying in property taxes a year. US median: {usd.format(US_ACS.medianRealEstateTaxes ?? 0)}.
              Where RentX shows a tax &ldquo;ratio&rdquo;, it is this median divided by the median home value; it is not a
              legal tax rate.
            </li>
            <li>
              Mean commute: aggregate travel time to work (
              <a href={ACS_TABLE_URLS.commute} target="_blank" rel="noopener noreferrer" className="text-link">
                B08013
              </a>
              ) divided by the number of workers who do not work from home (
              <a href={ACS_TABLE_URLS.commuteWorkers} target="_blank" rel="noopener noreferrer" className="text-link">
                B08303
              </a>
              ). US: {(US_ACS.meanCommuteMinutes ?? 0).toFixed(1)} minutes one way.
            </li>
            <li>
              <a href={ACS_TABLE_URLS.burden} target="_blank" rel="noopener noreferrer" className="text-link">
                Gross rent as a share of income (B25070)
              </a>
              : the share of renter households paying 30% or more, and 50% or more, of income on rent, out of households for
              which the share can be computed. US: {(US_ACS.rentBurdenedShare ?? 0).toFixed(1)}% and{" "}
              {(US_ACS.severelyRentBurdenedShare ?? 0).toFixed(1)}%.
            </li>
            <li>
              <a href={ACS_TABLE_URLS.householdSize} target="_blank" rel="noopener noreferrer" className="text-link">
                Average household size (B25010)
              </a>
              . US: {(US_ACS.avgHouseholdSize ?? 0).toFixed(2)} people.
            </li>
          </ul>
        </section>

        <section className={sectionCls} aria-labelledby="m-calc">
          <h2 id="m-calc" className={h2Cls}>
            How we calculate derived figures
          </h2>
          <ul className="list-disc space-y-3 pl-6 text-[17px] leading-[1.7] text-ink/85">
            <li>
              <strong>Rent as a share of income</strong> = median gross rent × 12 ÷ median household income. Compared with
              the 30% line HUD uses to define cost-burdened households.
            </li>
            <li>
              <strong>Price-to-rent ratio</strong> = median home value ÷ (median gross rent × 12).
            </li>
            <li>
              <strong>Price-adjusted income</strong> = median household income ÷ (overall RPP ÷ 100). It expresses local
              income in dollars with national-average buying power.
            </li>
            <li>
              <strong>Salary to keep the same buying power</strong> (compare pages) = current salary × (destination RPP ÷
              origin RPP), rounded to the nearest $500.
            </li>
            <li>
              <strong>Budget translator</strong> (city pages) = your rent × (destination housing RPP ÷ origin housing RPP)
              + your other spending × (destination overall RPP ÷ origin overall RPP). The only dollar amounts are the ones
              you enter.
            </li>
            <li>
              <strong>Change over time</strong> compares a place&apos;s RPP in two years. Because RPPs are relative to the
              US in each year, a rise means prices grew faster there than nationally, not that prices rose.
            </li>
            <li>
              <strong>Distances</strong> are straight-line (great-circle) miles between the coordinates Census publishes for
              each city.
            </li>
          </ul>
        </section>

        <section className={sectionCls} aria-labelledby="m-cover">
          <h2 id="m-cover" className={h2Cls}>
            Which places are covered
          </h2>
          <p className={pCls}>
            States: all 50 and the District of Columbia ({STATES.length} in total). Cities: the first-named principal city
            of each of the 100 largest metropolitan statistical areas by July 1, 2024 population, plus Cambridge, MA and
            Boulder, CO ({CITIES.length} in total). For three metros a different name reads better: Urban Honolulu is shown
            as Honolulu, Boise City as Boise, and the Kiryas Joel-Poughkeepsie-Newburgh metro under Poughkeepsie.
          </p>
          <p className={pCls}>
            BEA publishes price levels for metro areas, not individual cities. A city page therefore shows its
            metro&apos;s price levels, alongside rent, home value and income figures for the city itself.
          </p>
        </section>

        <section className={sectionCls} aria-labelledby="m-limits">
          <h2 id="m-limits" className={h2Cls}>
            Limits you should know about
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-[17px] leading-[1.7] text-ink/85">
            <li>RPPs measure prices, not taxes. State and local income, sales and property taxes are not included.</li>
            <li>
              RPPs price the same national basket everywhere. Your own spending may lean more on rent, a car or childcare
              than the average household&apos;s.
            </li>
            <li>
              Differences of one or two index points are within normal statistical noise and should not decide a move.
            </li>
            <li>
              ACS rents include long-standing leases, so asking rents for an apartment you would sign today are usually
              higher, especially in metros where rents rose quickly after 2020.
            </li>
            <li>Every ACS figure has a margin of error. For large cities it is small; for smaller ones it can be several percent.</li>
            <li>
              Price levels exist only at metro level, so a city and its suburbs share one figure even when neighborhoods
              differ a lot.
            </li>
          </ul>
        </section>

        <section className={sectionCls} aria-labelledby="m-updates">
          <h2 id="m-updates" className={h2Cls}>
            Updates and corrections
          </h2>
          <p className={pCls}>
            BEA releases new RPPs once a year, usually in December, and Census releases new 5-year ACS figures each
            December. We rebuild the data after each release. If you find a number that does not match the source,
            please <Link href="/contact" className="text-link">contact us</Link> and we will check and correct it. See our{" "}
            <Link href="/editorial-policy" className="text-link">editorial policy</Link> for how articles are written and
            reviewed.
          </p>
        </section>
      </div>
    </div>
  );
}
