import type { AcsFigures, City } from "./data";
import { LATEST_RPP_YEAR, US_ACS, getCities } from "./data";
import { priceAdjustedIncome, usd } from "./metrics";

/**
 * Pair-specific analysis for /compare/<a>-vs-<b>/ pages. Every sentence is built from the two places'
 * own figures (BEA price levels and history, Census ACS 2020-2024), so no two comparisons read alike.
 */

const acsOf = (c: City): AcsFigures => c.cityAcs ?? c.metro.acs;
const pct1 = (n: number) => `${n.toFixed(1)}%`;
const BASE_YEAR = "2019";
const WORKDAYS = 250;

/** Rank of a metro's overall price level among the metros RentX covers (1 = most expensive). */
function priceRank(city: City) {
  const metros = new Map(getCities().map((c) => [c.metro.code, c.metro.rpp.all]));
  const sorted = [...metros.values()].sort((a, b) => b - a);
  return { rank: sorted.indexOf(city.metro.rpp.all) + 1, of: sorted.length };
}

function trend(city: City) {
  const h = city.metro.rppHistory;
  const start = h[BASE_YEAR]?.all;
  const end = h[String(LATEST_RPP_YEAR)]?.all ?? city.metro.rpp.all;
  return start ? { start, end, change: Math.round((end - start) * 10) / 10 } : null;
}

const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

export type CompareFactRow = { label: string; a: string; b: string; us: string };

export function compareFacts(from: City, to: City): CompareFactRow[] {
  const a = acsOf(from);
  const b = acsOf(to);
  const fmt = (v: number | null | undefined, f: (n: number) => string) => (v == null ? "n/a" : f(v));
  return [
    { label: "Renters paying 30%+ of income on rent", a: fmt(a.rentBurdenedShare, pct1), b: fmt(b.rentBurdenedShare, pct1), us: fmt(US_ACS.rentBurdenedShare, pct1) },
    { label: "Renters paying 50%+ of income on rent", a: fmt(a.severelyRentBurdenedShare, pct1), b: fmt(b.severelyRentBurdenedShare, pct1), us: fmt(US_ACS.severelyRentBurdenedShare, pct1) },
    { label: "Median real estate taxes paid / year", a: fmt(a.medianRealEstateTaxes, usd.format), b: fmt(b.medianRealEstateTaxes, usd.format), us: fmt(US_ACS.medianRealEstateTaxes, usd.format) },
    { label: "Average commute, one way", a: fmt(a.meanCommuteMinutes, (n) => `${n.toFixed(1)} min`), b: fmt(b.meanCommuteMinutes, (n) => `${n.toFixed(1)} min`), us: fmt(US_ACS.meanCommuteMinutes, (n) => `${n.toFixed(1)} min`) },
    { label: "Average household size", a: fmt(a.avgHouseholdSize, (n) => n.toFixed(2)), b: fmt(b.avgHouseholdSize, (n) => n.toFixed(2)), us: fmt(US_ACS.avgHouseholdSize, (n) => n.toFixed(2)) }
  ];
}

/** Paragraphs of pair-specific analysis. Sentences are skipped when Census suppresses a figure. */
export function compareNarrative(from: City, to: City): { heading: string; text: string }[] {
  const a = acsOf(from);
  const b = acsOf(to);
  const out: { heading: string; text: string }[] = [];
  const sameMetro = from.metro.code === to.metro.code;

  // 1. Where each metro ranks and how prices moved since 2019.
  if (!sameMetro) {
    const ra = priceRank(from);
    const rb = priceRank(to);
    const ta = trend(from);
    const tb = trend(to);
    let text = `Among the ${ra.of} metro areas RentX covers, the ${from.metro.name} metro ranks ${ordinal(ra.rank)} for overall prices and the ${to.metro.name} metro ranks ${ordinal(rb.rank)} (1 is the most expensive).`;
    if (ta && tb) {
      const gapStart = Math.round(Math.abs(ta.start - tb.start) * 10) / 10;
      const gapEnd = Math.round(Math.abs(ta.end - tb.end) * 10) / 10;
      const dir = (c: number) => (Math.abs(c) < 0.1 ? "held at" : c > 0 ? `rose ${c.toFixed(1)} points to` : `fell ${Math.abs(c).toFixed(1)} points to`);
      text += ` Relative to the national average, ${from.cityName}'s price level ${dir(ta.change)} ${ta.end.toFixed(1)} between ${BASE_YEAR} and ${LATEST_RPP_YEAR}, while ${to.cityName}'s ${dir(tb.change)} ${tb.end.toFixed(1)}.`;
      text +=
        Math.abs(gapEnd - gapStart) < 0.3
          ? ` The gap between the two has stayed close to ${gapEnd.toFixed(1)} points.`
          : ` The gap between them ${gapEnd > gapStart ? "widened" : "narrowed"} from ${gapStart.toFixed(1)} to ${gapEnd.toFixed(1)} points, so a move today ${gapEnd > gapStart ? "changes your costs more" : "changes your costs less"} than it would have in ${BASE_YEAR}.`;
    }
    out.push({ heading: "How the two metros rank and how prices moved", text });
  }

  // 2. Renting: a worked example with the destination's rent and the origin's income.
  {
    const shareNow = (a.medianRent * 12) / a.medianIncome;
    const shareAfter = (b.medianRent * 12) / a.medianIncome;
    let text = `A household earning ${from.cityName}'s median income of ${usd.format(a.medianIncome)} that rents at the local median of ${usd.format(a.medianRent)} a month spends about ${pct1(
      shareNow * 100
    )} of its income on rent. If the same household moved without a pay change and paid ${to.cityName}'s median rent of ${usd.format(b.medianRent)}, the share would be about ${pct1(shareAfter * 100)}, a ${
      b.medianRent >= a.medianRent ? "rise" : "drop"
    } of ${usd.format(Math.abs(b.medianRent - a.medianRent) * 12)} a year.`;
    if (a.rentBurdenedShare != null && b.rentBurdenedShare != null) {
      text += ` Among current renters, ${pct1(a.rentBurdenedShare)} in ${from.cityName} and ${pct1(b.rentBurdenedShare)} in ${to.cityName} pay 30% or more of their income on rent (US: ${pct1(US_ACS.rentBurdenedShare ?? 0)}).`;
    }
    out.push({ heading: `Renting in ${to.cityName} on a ${from.cityName} income`, text });
  }

  // 3. Buying: home values, property taxes and the effective rate.
  if (a.medianHomeValue && b.medianHomeValue && a.medianRealEstateTaxes && b.medianRealEstateTaxes) {
    const ra = (a.medianRealEstateTaxes / a.medianHomeValue) * 100;
    const rb = (b.medianRealEstateTaxes / b.medianHomeValue) * 100;
    const text = `The median owner-occupied home is valued at ${usd.format(a.medianHomeValue)} in ${from.cityName} and ${usd.format(b.medianHomeValue)} in ${to.cityName}. Owners report paying a median ${usd.format(
      a.medianRealEstateTaxes
    )} and ${usd.format(b.medianRealEstateTaxes)} a year in real estate taxes, roughly ${ra.toFixed(2)}% and ${rb.toFixed(2)}% of the median value. On a home of the same value, ${to.cityName}'s ratio means ${
      Math.abs(rb - ra) < 0.05 ? "a similar tax bill" : `a ${rb > ra ? "higher" : "lower"} tax bill`
    }: about ${usd.format(Math.round((b.medianHomeValue * rb) / 100 / 12))} a month on ${to.cityName}'s median-valued home. These are survey medians, not tax rates: your bill depends on the assessed value and local levies.`;
    out.push({ heading: "Buying: home values and property taxes", text });
  }

  // 4. Incomes in real terms.
  if (!sameMetro) {
    const ra = priceAdjustedIncome(a, from.metro.rpp);
    const rb = priceAdjustedIncome(b, to.metro.rpp);
    const lead = ra >= rb ? from : to;
    const text = `Median household income is ${usd.format(a.medianIncome)} in ${from.cityName} and ${usd.format(b.medianIncome)} in ${to.cityName}. Dividing each by its metro's price level turns them into US-average dollars: ${usd.format(
      ra
    )} and ${usd.format(rb)}. By that measure the typical ${lead.cityName} household can buy about ${Math.round((Math.max(ra, rb) / Math.min(ra, rb) - 1) * 100)}% more, ${
      (ra >= rb) === a.medianIncome >= b.medianIncome ? "in line with" : "the reverse of"
    } what the raw incomes suggest. Incomes are household medians, so they say little about any one job; compare a specific offer with the salary table above.`;
    out.push({ heading: "Incomes after adjusting for prices", text });
  }

  // 5. Household size.
  if (a.avgHouseholdSize && b.avgHouseholdSize) {
    const text = `The average household has ${a.avgHouseholdSize.toFixed(2)} people in ${from.cityName} and ${b.avgHouseholdSize.toFixed(2)} in ${to.cityName} (US: ${(US_ACS.avgHouseholdSize ?? 0).toFixed(
      2
    )}). ${
      Math.abs(a.avgHouseholdSize - b.avgHouseholdSize) >= 0.15
        ? `The difference hints at a different housing stock: ${b.avgHouseholdSize > a.avgHouseholdSize ? `${to.cityName} leans toward family-sized homes` : `${to.cityName} has more small households, often in apartments`}, which affects what is available to rent.`
        : "Household sizes are similar, so the mix of homes on offer is likely to feel familiar."
    }`;
    out.push({ heading: "Who lives there", text });
  }

  // 6. Commuting time.
  if (a.meanCommuteMinutes && b.meanCommuteMinutes) {
    const yearly = (m: number) => Math.round((m * 2 * WORKDAYS) / 60);
    const diff = yearly(b.meanCommuteMinutes) - yearly(a.meanCommuteMinutes);
    const text = `Workers who travel to a job spend an average of ${a.meanCommuteMinutes.toFixed(1)} minutes each way in ${from.cityName} and ${b.meanCommuteMinutes.toFixed(
      1
    )} minutes in ${to.cityName}. Over ${WORKDAYS} workdays that is about ${yearly(a.meanCommuteMinutes)} and ${yearly(b.meanCommuteMinutes)} hours a year, ${
      Math.abs(diff) < 5 ? "roughly the same" : `${Math.abs(diff)} hours ${diff > 0 ? "more" : "less"} in ${to.cityName}`
    }. Your own commute depends on where you live and work, but the averages show how spread out each place is.`;
    out.push({ heading: "Time spent commuting", text });
  }

  return out;
}
