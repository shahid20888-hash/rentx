import Link from "next/link";
import type { Route } from "next";
import articleData from "@/lib/generated/article-data.json";
import type { AcsFigures, City } from "@/lib/data";
import { getStateByCode } from "@/lib/data";
import { RENTERS_HUB_PATH, rentersInsurance } from "@/lib/insurance";

type Facts = {
  commute: { irsLatest: { period: string; business_cents: string; source: string } };
  ptax: { all: Record<string, { tax: number; value: number; ratio: number }> };
};
const FACTS = (articleData as unknown as { facts: Facts }).facts;

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const pct = (from: number, to: number) => Math.round(((to - from) / from) * 1000) / 10;

type Props = {
  from: City;
  to: City;
  a: AcsFigures;
  b: AcsFigures;
  miles: number;
  /** Percent change in the overall BEA price level from the origin to the destination metro. */
  overallPct: number;
  /** Destination salary that buys the same as $75,000 in the origin. */
  equivalent75k: number;
};

/**
 * "Moving from A to B": one-off and state-level costs of the move, and a verdict paragraph built only
 * from the figures on the page (BEA price levels, ACS rent and income, NAIC premiums, IRS mileage rate).
 */
export function MovingCosts({ from, to, a, b, miles, overallPct, equivalent75k }: Props) {
  const sA = getStateByCode(from.stateCode);
  const sB = getStateByCode(to.stateCode);
  const insA = sA ? rentersInsurance(sA.slug) : null;
  const insB = sB ? rentersInsurance(sB.slug) : null;
  const taxA = sA ? FACTS.ptax.all[sA.slug] : undefined;
  const taxB = sB ? FACTS.ptax.all[sB.slug] : undefined;
  const irs = FACTS.commute.irsLatest;
  const cents = Number(irs.business_cents);
  const sameState = from.stateCode === to.stateCode;
  const sameMetro = from.metro.code === to.metro.code;
  const rentPct = pct(a.medianRent, b.medianRent);
  const incomePct = pct(a.medianIncome, b.medianIncome);

  let conclusion: string;
  if (sameMetro) {
    conclusion = `Because both cities share one metro area, everyday prices are the same on BEA's measure; the decision rests on rent (${usd(a.medianRent)} against ${usd(
      b.medianRent
    )} a month) and on the job or salary you would have.`;
  } else if (overallPct <= -2) {
    conclusion = `On these figures the move lowers everyday costs: a salary could fall by up to about ${Math.abs(
      Math.round((1 - equivalent75k / 75000) * 100)
    )}% and still buy the same basket of goods and services, before taxes.`;
  } else if (overallPct >= 2) {
    conclusion = `On these figures the move raises everyday costs: pay would need to rise by about ${Math.round(
      (equivalent75k / 75000 - 1) * 100
    )}% to buy the same basket of goods and services, before taxes.`;
  } else {
    conclusion = `Overall prices are within 2% of each other, so the rent you find and the salary you are offered will decide whether the move saves money.`;
  }

  return (
    <section aria-labelledby="moving-heading" className="space-y-5">
      <h2 id="moving-heading" className="section-title">
        Moving from {from.cityName} to {to.cityName}: costs to consider
      </h2>
      <p className="max-w-3xl text-[16px] leading-relaxed text-ink/80">
        The tables above compare everyday prices. A move from {from.cityName} to {to.cityName} also brings one-off costs and some that are set by
        the state:
      </p>
      <ul className="max-w-3xl list-disc space-y-2 pl-6 text-[16px] leading-relaxed text-ink/80 marker:text-brand">
        {!sameMetro && miles >= 30 && (
          <li>
            <strong className="text-ink">Distance.</strong> The two cities are about {miles.toLocaleString("en-US")} miles apart in a straight line,
            and the road route is longer. At the IRS business mileage rate of {cents} cents a mile ({irs.period}), driving one car that far
            represents at least {usd((miles * cents) / 100)} in vehicle running costs, before movers, a truck or shipping.
          </li>
        )}
        {insA && insB && sA && sB && (
          <li>
            <strong className="text-ink">Renters insurance.</strong>{" "}
            {sameState
              ? `${from.cityName} and ${to.cityName} are both in ${sA.name}, so the state's average renters premium of $${insA.annual} a year (${insA.year}, NAIC) applies to both; your own quote depends on the address and coverage.`
              : `Moving from ${from.cityName} to ${to.cityName} takes you from ${sA.name}, where the average renters premium was $${insA.annual} a year in ${insA.year}, to ${sB.name}, where it was $${insB.annual} (NAIC): ${
                  insB.annual === insA.annual
                    ? "the same average"
                    : `$${Math.abs(insB.annual - insA.annual)} a year ${insB.annual > insA.annual ? "more" : "less"} on average`
                }.`}{" "}
            <Link href={RENTERS_HUB_PATH} className="text-link">
              Renters insurance by state
            </Link>
          </li>
        )}
        {taxA && taxB && sA && sB && (
          <li>
            <strong className="text-ink">Property tax, if you buy.</strong>{" "}
            {sameState
              ? `Buying in ${to.cityName} instead of ${from.cityName} keeps you in ${sA.name}, where owners pay a median of ${usd(taxA.tax)} a year, about ${taxA.ratio.toFixed(2)}% of the median home value (Census ACS); local rates vary by county and city.`
              : `If you buy in ${to.cityName} rather than ${from.cityName}, ${sB.name} owners pay a median of ${usd(taxB.tax)} a year (${taxB.ratio.toFixed(2)}% of the median home value), against ${usd(
                  taxA.tax
                )} (${taxA.ratio.toFixed(2)}%) for owners in ${sA.name}, according to the Census ACS.`}{" "}
            <Link href={"/insights/property-taxes-by-state/" as Route} className="text-link">
              Property taxes by state
            </Link>
          </li>
        )}
        <li>
          <strong className="text-ink">Deposits and overlap.</strong> At the {to.cityName} median rent of {usd(b.medianRent)}, a deposit and the
          first month&apos;s rent can come to about {usd(b.medianRent * 2)} if the deposit equals one month, often paid while you still owe rent in{" "}
          {from.cityName} ({usd(a.medianRent)} at the median). Deposit rules and limits vary by state. Our guide to the{" "}
          <Link href={"/insights/hidden-costs-of-moving-to-another-state/" as Route} className="text-link">
            hidden costs of moving to another state
          </Link>{" "}
          lists the rest.
        </li>
      </ul>
      <h3 className="font-display text-xl font-semibold text-ink">The verdict on the numbers</h3>
      <p className="max-w-3xl text-[16px] leading-relaxed text-ink/80">
        {sameMetro
          ? `${from.cityName} and ${to.cityName} are in the same metro area.`
          : `Everyday prices in the ${to.cityName} metro are ${Math.abs(overallPct).toFixed(1)}% ${overallPct < 0 ? "lower" : "higher"} than in the ${from.cityName} metro.`}{" "}
        Median gross rent is {usd(b.medianRent)} a month in {to.cityName} against {usd(a.medianRent)} in {from.cityName} (
        {rentPct >= 0 ? "+" : "−"}
        {Math.abs(rentPct).toFixed(1)}%), and the median household earns {usd(b.medianIncome)} against {usd(a.medianIncome)} (
        {incomePct >= 0 ? "+" : "−"}
        {Math.abs(incomePct).toFixed(1)}%). {!sameMetro && `$75,000 in ${from.cityName} buys about as much as ${usd(equivalent75k)} in ${to.cityName}. `}
        {conclusion}
      </p>
      <p className="text-sm leading-relaxed text-muted">
        Sources for the {from.cityName} and {to.cityName} figures: BEA Regional Price Parities; Census Bureau ACS 2020–2024 (B25064, B19013, B25103,
        B25077); NAIC Homeowners Insurance Report, data for 2023; IRS standard mileage rates ({irs.source}). Straight-line distance between city
        centers.
      </p>
    </section>
  );
}
