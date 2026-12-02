import type { City, State } from "./data";
import { CITIES, LATEST_RPP_YEAR, STATES, US_ACS, getStateByCode } from "./data";
import { compareHref } from "./comparePairs";
import articleData from "./generated/article-data.json";

const FACTS = (articleData as unknown as { facts: { childcare: { all: Record<string, { infant: number; share: number }> }; insurance: { us: number; all: Record<string, number> } } }).facts;
import {
  housingChange,
  milesBetween,
  monthsOfRentCovered,
  num,
  pctDiff,
  priceAdjustedIncome,
  priceToRent,
  rankBy,
  rentShareOfIncome,
  rppChange,
  usd
} from "./metrics";

/**
 * Builds the written analysis on city and state pages from each place's own numbers.
 * Sections and sentences are chosen by what the data shows (direction, size, rank), so the
 * set of statements differs from page to page rather than swapping a name into fixed text.
 */

export type NarrativeLink = { href: string; label: string };
export type NarrativeSection = { id: string; heading: string; paragraphs: string[]; links?: NarrativeLink[] };

const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const pctWord = (p: number) => (p === 0 ? "the same as" : `${Math.abs(p)}% ${p > 0 ? "higher than" : "lower than"}`);
const share = (x: number) => `${Math.round(x * 100)}%`;
const BASE_YEAR = 2019;

/** Compares median rent with the most a median-income household could pay under HUD's 30% cost-burden line. */
function rentToIncomeTake(rent: number, income: number) {
  const cap = Math.round((income * 0.3) / 12);
  const gap = cap - rent;
  if (gap < 0) return `At the 30% line HUD uses for cost burden, a median-income household could afford ${usd.format(cap)} a month, ${usd.format(-gap)} less than median rent.`;
  return `At the 30% line HUD uses for cost burden, a median-income household could afford ${usd.format(cap)} a month, leaving ${usd.format(gap)} of headroom over median rent.`;
}

function priceToRentTake(ratio: number) {
  const r = ratio.toFixed(1);
  if (ratio >= 21) return `A common rule of thumb treats ratios above 20 as favoring renting, and ${r} is ${(ratio - 20).toFixed(1)} above that line.`;
  if (ratio >= 16) return `By a common rule of thumb, ${r} falls in the 16-to-20 middle band, where time in the home and mortgage rate decide the answer.`;
  return `By a common rule of thumb, ratios of 15 or below favor buying; ${r} is ${(16 - ratio).toFixed(1)} under the 16 mark.`;
}

// ---------------- Cities ----------------

export function buildCityNarrative(city: City): NarrativeSection[] {
  const sections: NarrativeSection[] = [];
  const m = city.metro;
  const state = getStateByCode(city.stateCode);
  const local = city.cityAcs ?? m.acs;
  const shortMetro = m.name.split(",")[0];

  // 1. City versus its own metro area: inside the city limits vs the wider region.
  if (city.cityAcs) {
    const rentGap = pctDiff(city.cityAcs.medianRent, m.acs.medianRent);
    const incomeGap = pctDiff(city.cityAcs.medianIncome, m.acs.medianIncome);
    const paras: string[] = [];
    if (Math.abs(rentGap) <= 2) {
      paras.push(
        `Rent inside ${city.cityName}'s city limits is almost identical to the metro-wide figure: a median of ${usd.format(city.cityAcs.medianRent)} a month in the city against ${usd.format(m.acs.medianRent)} across the ${shortMetro} area.`
      );
    } else {
      paras.push(
        `The median gross rent inside ${city.cityName} is ${usd.format(city.cityAcs.medianRent)} a month, ${pctWord(rentGap)} the ${usd.format(m.acs.medianRent)} median for the ${shortMetro} metro area as a whole${
          rentGap > 0
            ? `, so at the median the rest of the metro rents for about ${usd.format(city.cityAcs.medianRent - m.acs.medianRent)} a month less than the city.`
            : `, so at the median the core city is about ${usd.format(m.acs.medianRent - city.cityAcs.medianRent)} a month cheaper than the metro around it.`
        }`
      );
    }
    if (Math.abs(incomeGap) >= 5) {
      const lead =
        Math.abs(rentGap) <= 2 ? "Incomes differ more than rents do" : (incomeGap > 0) === (rentGap > 0) ? "Incomes split the same way" : "Incomes split the other way";
      paras.push(
        `${lead}: median household income is ${usd.format(city.cityAcs.medianIncome)} in the city and ${usd.format(m.acs.medianIncome)} metro-wide, ${Math.abs(incomeGap)}% ${incomeGap > 0 ? "higher" : "lower"} inside the city limits.`
      );
    }
    sections.push({ id: "city-vs-metro", heading: `${city.cityName} compared with its metro area`, paragraphs: paras });
  }

  // 2. Rent against income.
  const rs = rentShareOfIncome(local);
  const usShare = rentShareOfIncome(US_ACS);
  const rsRank = rankBy(CITIES, city, (c) => rentShareOfIncome(c.cityAcs ?? c.metro.acs));
  const months = monthsOfRentCovered(local);
  sections.push({
    id: "rent-vs-income",
    heading: `How far a typical income goes on rent in ${city.cityName}`,
    paragraphs: [
      `A year of median rent (${usd.format(local.medianRent * 12)}) takes ${share(rs)} of the median household income of ${usd.format(local.medianIncome)}, against ${share(usShare)} nationally; put another way, that income would cover about ${months.toFixed(1)} months of rent.`,
      `${rentToIncomeTake(local.medianRent, local.medianIncome)} Among the ${CITIES.length} cities RentX covers, ${city.cityName} ranks ${ordinal(rsRank)} on this measure, where 1st means rent takes the smallest share of income.`
    ]
  });

  // 3. Prices and the state.
  if (state) {
    const allGap = Math.round((m.rpp.all - state.rpp.all) * 10) / 10;
    const housingGap = Math.round((m.rpp.housing - state.rpp.housing) * 10) / 10;
    const stateRentGap = pctDiff(local.medianRent, state.acs.medianRent);
    const inState = CITIES.filter((c) => c.stateCode === city.stateCode);
    const paras = [
      `BEA puts overall prices in the ${shortMetro} metro area at ${m.rpp.all.toFixed(1)} for ${LATEST_RPP_YEAR}, against ${state.rpp.all.toFixed(1)} for ${state.name} as a whole, a difference of ${Math.abs(allGap).toFixed(1)} points${allGap >= 0 ? " on the expensive side" : " on the cheaper side"}. Around ${city.cityName}, the gap for rents alone is ${Math.abs(housingGap).toFixed(1)} points (${m.rpp.housing.toFixed(1)} vs ${state.rpp.housing.toFixed(1)}), which tells you how much of the difference comes from housing.`,
      `In dollars, median rent in ${city.cityName} is ${pctWord(stateRentGap)} the ${state.name} median of ${usd.format(state.acs.medianRent)}.`
    ];
    if (inState.length > 1) {
      const sorted = [...inState].sort((a, b) => a.metro.rpp.all - b.metro.rpp.all);
      const pos = sorted.indexOf(city) + 1;
      paras.push(
        pos === 1
          ? `Of the ${inState.length} ${state.name} cities on RentX, this is the least expensive metro by overall prices.`
          : pos === inState.length
            ? `Of the ${inState.length} ${state.name} cities on RentX, this is the most expensive metro by overall prices; ${sorted[0].cityName} is the cheapest at ${sorted[0].metro.rpp.all.toFixed(1)}.`
            : `It sits ${ordinal(pos)} of the ${inState.length} ${state.name} cities on RentX by overall prices, between ${sorted[0].cityName} (${sorted[0].metro.rpp.all.toFixed(1)}) at the low end and ${sorted[sorted.length - 1].cityName} (${sorted[sorted.length - 1].metro.rpp.all.toFixed(1)}) at the top.`
      );
    }
    sections.push({ id: "vs-state", heading: `${city.cityName} against the rest of ${state.name}`, paragraphs: paras });
  }

  // 4. Nearby alternatives: closest cheaper and pricier metros.
  const others = CITIES.filter((c) => c.metro.code !== m.code)
    .map((c) => ({ c, miles: milesBetween(city, c) }))
    .sort((a, b) => a.miles - b.miles);
  const cheaper = others.find((o) => o.c.metro.rpp.all < m.rpp.all - 1);
  const pricier = others.find((o) => o.c.metro.rpp.all > m.rpp.all + 1);
  const nearParas: string[] = [];
  const nearLinks: NarrativeLink[] = [];
  if (cheaper) {
    const rentDiff = pctDiff((cheaper.c.cityAcs ?? cheaper.c.metro.acs).medianRent, local.medianRent);
    nearParas.push(
      `The closest cheaper metro RentX tracks is ${cheaper.c.cityName}, ${cheaper.c.stateCode}, about ${Math.round(cheaper.miles)} miles away, with overall prices of ${cheaper.c.metro.rpp.all.toFixed(1)} and a median rent ${pctWord(rentDiff)} ${city.cityName}'s.`
    );
    nearLinks.push({ href: compareHref(city.slug, cheaper.c.slug), label: `${city.cityName} vs ${cheaper.c.cityName}` });
  } else {
    nearParas.push(`No metro RentX tracks has lower overall prices than ${city.cityName}, so there is no cheaper option to point to among the largest US metros.`);
  }
  if (pricier) {
    nearParas.push(
      `In the other direction, the nearest pricier metro is ${pricier.c.cityName}, ${pricier.c.stateCode} (${Math.round(pricier.miles)} miles, overall ${pricier.c.metro.rpp.all.toFixed(1)}), where the same basket of goods and services costs ${(((pricier.c.metro.rpp.all - m.rpp.all) / m.rpp.all) * 100).toFixed(1)}% more.`
    );
    nearLinks.push({ href: compareHref(city.slug, pricier.c.slug), label: `${city.cityName} vs ${pricier.c.cityName}` });
  }
  sections.push({ id: "nearby", heading: "Nearby cheaper and pricier options", paragraphs: nearParas, links: nearLinks });

  // 5. Change over time.
  const ch = rppChange(m.rppHistory, BASE_YEAR, LATEST_RPP_YEAR);
  const hch = housingChange(m.rppHistory, BASE_YEAR, LATEST_RPP_YEAR);
  if (ch !== null && hch !== null) {
    const years = Object.keys(m.rppHistory).map(Number);
    const peakYear = years.reduce((best, y) => (m.rppHistory[String(y)].all > m.rppHistory[String(best)].all ? y : best), years[0]);
    const lowYear = years.reduce((best, y) => (m.rppHistory[String(y)].all < m.rppHistory[String(best)].all ? y : best), years[0]);
    const sch = state ? rppChange(state.rppHistory, BASE_YEAR, LATEST_RPP_YEAR) : null;
    const stateTrend = state && sch !== null ? `, against ${sch >= 0 ? "+" : ""}${sch.toFixed(1)} for ${state.name} as a whole` : "";
    const dir = Math.abs(ch) < 0.5 ? "barely moved" : ch > 0 ? `rose ${ch.toFixed(1)} points` : `fell ${Math.abs(ch).toFixed(1)} points`;
    sections.push({
      id: "trend",
      heading: `How ${city.cityName}'s prices moved relative to the US`,
      paragraphs: [
        `Between ${BASE_YEAR} and ${LATEST_RPP_YEAR} the price level of the metro around ${city.cityName} ${dir} relative to the national average, from ${m.rppHistory[String(BASE_YEAR)].all.toFixed(1)} to ${m.rpp.all.toFixed(1)}, while its rent level moved ${hch >= 0 ? "up" : "down"} ${Math.abs(hch).toFixed(1)} points${stateTrend}.`,
        `Across the full BEA series back to ${years[0]}, the relative price level around ${city.cityName} was highest in ${peakYear} (${m.rppHistory[String(peakYear)].all.toFixed(1)}) and lowest in ${lowYear} (${m.rppHistory[String(lowYear)].all.toFixed(1)}).`
      ]
    });
  }

  // 6. Buying.
  const ptr = priceToRent(local);
  if (ptr && local.medianHomeValue) {
    const ptrRank = rankBy(
      CITIES.filter((c) => priceToRent(c.cityAcs ?? c.metro.acs) !== null),
      city,
      (c) => priceToRent(c.cityAcs ?? c.metro.acs) ?? 0
    );
    sections.push({
      id: "buying",
      heading: `Renting or buying in ${city.cityName}`,
      paragraphs: [
        `The median owner-occupied home in ${city.cityName} is valued at ${usd.format(local.medianHomeValue)}, which is ${ptr.toFixed(1)} times a year of median rent. That price-to-rent ratio ranks ${ordinal(ptrRank)} lowest of the ${CITIES.length} cities here; ${lowerFirst(priceToRentTake(ptr))}`
      ]
    });
  }

  // 7. Income adjusted for prices.
  const adj = priceAdjustedIncome(m.acs, m.rpp);
  const adjRank = CITIES.length + 1 - rankBy(CITIES, city, (c) => priceAdjustedIncome(c.metro.acs, c.metro.rpp));
  sections.push({
    id: "real-income",
    heading: "Income after adjusting for local prices",
    paragraphs: [
      `Dividing median household income in the ${city.cityName} metro (${usd.format(m.acs.medianIncome)}) by its price level gives ${usd.format(adj)} in US-average dollars. That ranks ${ordinal(adjRank)} highest of ${CITIES.length} metros on RentX; the US median household income is ${usd.format(US_ACS.medianIncome)}, so a typical household here has ${usd.format(Math.abs(adj - US_ACS.medianIncome))} ${
        adj > US_ACS.medianIncome ? "more" : "less"
      } a year in buying power than the typical US household.`
    ]
  });

  // Daily costs beyond prices: commute, rent burden and property taxes (metro, Census ACS 2020-2024).
  {
    const ma = m.acs;
    const metroList = Array.from(new Map(CITIES.map((c) => [c.metro.code, c.metro])).values());
    const daily: string[] = [];
    if (ma.meanCommuteMinutes != null && US_ACS.meanCommuteMinutes != null) {
      const r = 1 + metroList.filter((x) => (x.acs.meanCommuteMinutes ?? Infinity) < (ma.meanCommuteMinutes ?? 0)).length;
      daily.push(
        `For people living in and around ${city.cityName}, workers in the ${m.name} metro who travel to a job average ${ma.meanCommuteMinutes.toFixed(1)} minutes each way (US: ${US_ACS.meanCommuteMinutes.toFixed(1)}), the ${ordinal(r)} shortest of ${metroList.length} large metros and about ${Math.round((ma.meanCommuteMinutes * 2 * 250) / 60)} hours a year.`
      );
    }
    if (ma.rentBurdenedShare != null && US_ACS.rentBurdenedShare != null) {
      daily.push(
        `${ma.rentBurdenedShare.toFixed(1)}% of the metro's renter households pay 30% or more of their income on rent, ${ma.rentBurdenedShare > US_ACS.rentBurdenedShare ? "above" : "below"} the national ${US_ACS.rentBurdenedShare.toFixed(1)}%.`
      );
    }
    if (ma.medianRealEstateTaxes && ma.medianHomeValue) {
      daily.push(
        `Owners pay a median ${usd.format(ma.medianRealEstateTaxes)} a year in real estate taxes, about ${((ma.medianRealEstateTaxes / ma.medianHomeValue) * 100).toFixed(2)}% of the median home value of ${usd.format(ma.medianHomeValue)}.`
      );
    }
    if (daily.length)
      sections.push({
        id: "daily",
        heading: `Commuting, rent burden and property taxes around ${city.cityName}`,
        paragraphs: [daily.join(" ")],
        links: [{ href: "/insights/commute-times-by-metro/", label: "Commute times by metro" }]
      });
  }


  return sections;
}

// ---------------- States ----------------

export function buildStateNarrative(state: State): NarrativeSection[] {
  const sections: NarrativeSection[] = [];
  const cities = CITIES.filter((c) => c.stateCode === state.code);
  const rank = rankBy(STATES, state, (s) => s.rpp.all);
  const housingRank = rankBy(STATES, state, (s) => s.rpp.housing);
  const utilRank = rankBy(STATES, state, (s) => s.rpp.utilities);

  // 1. Where the state sits nationally, and what drives it.
  const gaps = (["housing", "goods", "utilities", "otherServices"] as const).map((k) => ({ k, v: state.rpp[k] }));
  const furthest = [...gaps].sort((a, b) => Math.abs(b.v - 100) - Math.abs(a.v - 100))[0];
  const labels = { housing: "rents", goods: "goods", utilities: "utilities", otherServices: "other services" } as const;
  sections.push({
    id: "national",
    heading: `Where ${state.name} sits nationally`,
    paragraphs: [
      `${state.name}'s overall price level was ${state.rpp.all.toFixed(1)} in ${LATEST_RPP_YEAR}, ${ordinal(rank)} lowest of the 50 states and DC. Rents rank ${ordinal(housingRank)} and utilities ${ordinal(utilRank)} on the same scale.`,
      `The category furthest from the national average is ${labels[furthest.k]}, at ${furthest.v.toFixed(1)}${
        furthest.k === "housing"
          ? `, ${Math.abs(furthest.v - state.rpp.goods).toFixed(1)} points away from the goods level of ${state.rpp.goods.toFixed(1)}.`
          : `, further out than rents (${state.rpp.housing.toFixed(1)}), which usually drive the gap between states.`
      }`
    ]
  });

  // 2. Rent against income.
  const rs = rentShareOfIncome(state.acs);
  const rsRank = rankBy(STATES, state, (s) => rentShareOfIncome(s.acs));
  sections.push({
    id: "rent-income",
    heading: "Rent against income",
    paragraphs: [
      `Median gross rent in ${state.name} is ${usd.format(state.acs.medianRent)} a month and median household income ${usd.format(state.acs.medianIncome)} a year, so a year of rent equals ${share(rs)} of income (${ordinal(rsRank)} lowest share of 51). ${rentToIncomeTake(state.acs.medianRent, state.acs.medianIncome)}`,
      `Adjusted for ${state.name}'s price level, the median income is worth ${usd.format(priceAdjustedIncome(state.acs, state.rpp))} in US-average dollars, against a national median of ${usd.format(US_ACS.medianIncome)}.`
    ]
  });

  // 3. Spread between the state's metros.
  if (cities.length >= 2) {
    const sorted = [...cities].sort((a, b) => a.metro.rpp.all - b.metro.rpp.all);
    const lo = sorted[0];
    const hi = sorted[sorted.length - 1];
    const loRent = (lo.cityAcs ?? lo.metro.acs).medianRent;
    const hiRent = (hi.cityAcs ?? hi.metro.acs).medianRent;
    sections.push({
      id: "spread",
      heading: `The gap between ${state.name}'s cheapest and priciest metros`,
      paragraphs: [
        `Among the ${cities.length} ${state.name} metros on RentX, overall prices run from ${lo.metro.rpp.all.toFixed(1)} in ${lo.cityName} to ${hi.metro.rpp.all.toFixed(1)} in ${hi.cityName}. Median rent is ${usd.format(loRent)} in ${lo.cityName} and ${usd.format(hiRent)} in ${hi.cityName}, a difference of ${usd.format(Math.abs(hiRent - loRent))} a month or ${usd.format(Math.abs(hiRent - loRent) * 12)} a year.`,
        `For a household paying ${usd.format(hiRent)} in ${hi.cityName}, a move to ${lo.cityName} would cut ${share(Math.abs(hiRent - loRent) / hiRent)} from the rent bill while staying under the same state tax rules.`
      ],
      links: [{ href: compareHref(hi.slug, lo.slug), label: `${hi.cityName} vs ${lo.cityName}` }]
    });
  } else if (cities.length === 1) {
    const c = cities[0];
    sections.push({
      id: "spread",
      heading: `${c.cityName} and the rest of ${state.name}`,
      paragraphs: [
        `${c.cityName} is the only ${state.name} metro among the 100 largest in the US. Its overall price level of ${c.metro.rpp.all.toFixed(1)} compares with ${state.rpp.all.toFixed(1)} for the state, so the rest of ${state.name} averages ${c.metro.rpp.all > state.rpp.all ? "cheaper" : "pricier"} than its biggest metro.`
      ]
    });
  } else {
    sections.push({
      id: "spread",
      heading: `No large metro in ${state.name}`,
      paragraphs: [
        `None of ${state.name}'s metro areas is among the 100 largest in the US, so RentX shows statewide figures only. Across the state, goods are priced at ${state.rpp.goods.toFixed(1)} and other services at ${state.rpp.otherServices.toFixed(1)}.`
      ]
    });
  }

  // 4. Change over time.
  const ch = rppChange(state.rppHistory, BASE_YEAR, LATEST_RPP_YEAR);
  const longCh = rppChange(state.rppHistory, 2008, LATEST_RPP_YEAR);
  if (ch !== null && longCh !== null) {
    const fasterCount = STATES.filter((s) => (rppChange(s.rppHistory, BASE_YEAR, LATEST_RPP_YEAR) ?? 0) > ch).length;
    sections.push({
      id: "trend",
      heading: "How the gap with the US has changed",
      paragraphs: [
        `Since ${BASE_YEAR}, ${state.name}'s price level relative to the US has ${Math.abs(ch) < 0.5 ? `held steady (${ch >= 0 ? "+" : ""}${ch.toFixed(1)} points)` : ch > 0 ? `climbed ${ch.toFixed(1)} points` : `slipped ${Math.abs(ch).toFixed(1)} points`}, from ${state.rppHistory[String(BASE_YEAR)].all.toFixed(1)} to ${state.rpp.all.toFixed(1)}, with ${fasterCount} states rising faster and a change of ${longCh >= 0 ? "+" : ""}${longCh.toFixed(1)} points since 2008.`
      ]
    });
  }

  // 5. Home values.
  const ptr = priceToRent(state.acs);
  if (ptr && state.acs.medianHomeValue) {
    const ptrRank = rankBy(STATES, state, (s) => priceToRent(s.acs) ?? 0);
    sections.push({
      id: "buying",
      heading: "Home values and the rent-or-buy question",
      paragraphs: [
        `The median home value of ${usd.format(state.acs.medianHomeValue)} is ${ptr.toFixed(1)} times a year of median rent, the ${ordinal(ptrRank)} lowest ratio of 51, against a US median home value of ${usd.format(US_ACS.medianHomeValue ?? 0)}; ${lowerFirst(priceToRentTake(ptr))}`
      ]
    });
  }

  // 6. Living costs beyond prices: rent burden, property taxes, commuting (Census ACS 2020-2024).
  const a = state.acs;
  const extra: string[] = [];
  if (a.rentBurdenedShare != null && US_ACS.rentBurdenedShare != null) {
    const bRank = rankBy(STATES, state, (s) => s.acs.rentBurdenedShare ?? 0);
    extra.push(
      `${a.rentBurdenedShare.toFixed(1)}% of ${state.name} renter households spend 30% or more of their income on rent, ${ordinal(bRank)} lowest of 51 (US: ${US_ACS.rentBurdenedShare.toFixed(1)}%), and ${(a.severelyRentBurdenedShare ?? 0).toFixed(1)}% spend half or more.`
    );
  }
  if (a.medianRealEstateTaxes && a.medianHomeValue) {
    const rate = (a.medianRealEstateTaxes / a.medianHomeValue) * 100;
    const tRank = rankBy(STATES, state, (s) => (s.acs.medianRealEstateTaxes && s.acs.medianHomeValue ? s.acs.medianRealEstateTaxes / s.acs.medianHomeValue : 0));
    extra.push(
      `Homeowners report a median ${usd.format(a.medianRealEstateTaxes)} a year in real estate taxes, about ${rate.toFixed(2)}% of the median home value and the ${ordinal(tRank)} lowest ratio among the states and DC (US median: ${usd.format(US_ACS.medianRealEstateTaxes ?? 0)}).`
    );
  }
  if (a.meanCommuteMinutes) {
    const cRank = rankBy(STATES, state, (s) => s.acs.meanCommuteMinutes ?? 0);
    extra.push(
      `Workers who travel to a job average ${a.meanCommuteMinutes.toFixed(1)} minutes each way, the ${ordinal(cRank)} shortest commute of 51, or about ${Math.round((a.meanCommuteMinutes * 2 * 250) / 60)} hours over 250 workdays.`
    );
  }
  const care = FACTS.childcare.all[state.slug];
  const premium = FACTS.insurance.all[state.slug];
  if (care) extra.push(`Full-time infant care in a childcare center has a median price of ${usd.format(care.infant)} a year in ${state.name} (Department of Labor estimate in 2023 dollars), ${care.share.toFixed(1)}% of the state's median family income.`);
  if (premium) extra.push(`Renters insurance averaged ${usd.format(premium)} a year in 2023, against a US average of ${usd.format(FACTS.insurance.us)} (NAIC).`);
  if (extra.length)
    sections.push({
      id: "daily",
      heading: "Rent burden, property taxes, commuting and other fixed costs",
      paragraphs: extra,
      links: [
        { href: "/insights/property-taxes-by-state/", label: "Property taxes by state" },
        { href: "/insights/rent-burden-by-state-and-metro/", label: "Rent burden by state" },
        ...(care ? [{ href: "/insights/childcare-costs-by-state/", label: "Childcare costs by state" }] : []),
        { href: "/insights/renters-insurance-by-state/", label: "Renters insurance by state" }
      ]
    });

  return sections;
}

export function populationLine(city: City) {
  return `${num.format(city.metro.population)} people (${ordinal(city.metro.popRank)} largest US metro)`;
}

export { ordinal };
