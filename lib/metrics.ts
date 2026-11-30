import type { AcsFigures, City, PriceParities, RppHistory, State } from "./data";
import { CITIES, STATES, US_ACS } from "./data";

/**
 * Figures calculated from the source data. Each function documents its formula; /methodology
 * repeats them in plain English.
 */

/** Share of median household income that median gross rent takes (rent x 12 / income). */
export function rentShareOfIncome(acs: AcsFigures): number {
  return (acs.medianRent * 12) / acs.medianIncome;
}

/** How many months of median rent the median household income would pay for (income / rent). */
export function monthsOfRentCovered(acs: AcsFigures): number {
  return acs.medianIncome / acs.medianRent;
}

/** Price-to-rent ratio: median home value / (median gross rent x 12). Null when home value is suppressed. */
export function priceToRent(acs: AcsFigures): number | null {
  return acs.medianHomeValue ? acs.medianHomeValue / (acs.medianRent * 12) : null;
}

/** Income adjusted for local prices: median income / (all-items RPP / 100). In "US-average dollars". */
export function priceAdjustedIncome(acs: AcsFigures, rpp: PriceParities): number {
  return acs.medianIncome / (rpp.all / 100);
}

/** A dollar amount as an index against the US figure (US = 100). */
export function dollarIndex(value: number, usValue: number): number {
  return Math.round((value / usValue) * 1000) / 10;
}

export function rentIndex(acs: AcsFigures): number {
  return dollarIndex(acs.medianRent, US_ACS.medianRent);
}

export function homeValueIndex(acs: AcsFigures): number | null {
  return acs.medianHomeValue && US_ACS.medianHomeValue ? dollarIndex(acs.medianHomeValue, US_ACS.medianHomeValue) : null;
}

/** Percent difference of a vs b, rounded to whole percent: (a - b) / b x 100. */
export function pctDiff(a: number, b: number): number {
  return Math.round(((a - b) / b) * 100);
}

/** Change in the all-items RPP between two years, in index points. */
export function rppChange(history: RppHistory, from: number, to: number): number | null {
  const a = history[String(from)]?.all;
  const b = history[String(to)]?.all;
  return a === undefined || b === undefined ? null : Math.round((b - a) * 10) / 10;
}

export function housingChange(history: RppHistory, from: number, to: number): number | null {
  const a = history[String(from)]?.housing;
  const b = history[String(to)]?.housing;
  return a === undefined || b === undefined ? null : Math.round((b - a) * 10) / 10;
}

/** Rank (1 = lowest value) of an item within a list by a numeric key. */
export function rankBy<T>(items: T[], item: T, value: (x: T) => number): number {
  return [...items].sort((a, b) => value(a) - value(b)).indexOf(item) + 1;
}

export function cityRank(city: City, by: (c: City) => number = (c) => c.metro.rpp.all) {
  return { rank: rankBy(CITIES, city, by), of: CITIES.length };
}

export function stateRank(state: State, by: (s: State) => number = (s) => s.rpp.all) {
  return { rank: rankBy(STATES, state, by), of: STATES.length };
}

/** Distance in miles between two lat/lng points (haversine). */
export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Format helpers shared by pages. */
export const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const num = new Intl.NumberFormat("en-US");
export const pct = (n: number, digits = 0) => `${(n * 100).toFixed(digits)}%`;
export const idx = (n: number) => n.toFixed(1);

/** Choices for the budget translator: every state and every city's metro, with their price parities. */
export function budgetOrigins() {
  return [
    ...CITIES.map((c) => ({ id: `city:${c.slug}`, label: `${c.cityName}, ${c.stateCode} metro`, all: c.metro.rpp.all, housing: c.metro.rpp.housing })),
    ...STATES.map((s) => ({ id: `state:${s.code}`, label: `${s.name} (statewide)`, all: s.rpp.all, housing: s.rpp.housing }))
  ].sort((a, b) => a.label.localeCompare(b.label));
}
