import type { City, State } from "./data";
import { US_ACS } from "./data";
import { cityHero, stateHero, type Photo } from "./photos";

import { compareToolHref } from "./compareParams";
import { pctDiff } from "./metrics";

/** Cards are client components; drop the inline blur data so it is not serialized into every page. */
const lite = (p: Photo | null): Photo | null => (p ? { ...p, blur: "" } : null);

/** Compact, serializable facts for cards and the QuickView bubble. All values come from places.json. */
export type PlaceSummary = {
  kind: "city" | "state";
  slug: string;
  name: string;
  sub: string;
  href: string;
  compareHref: string;
  photo: Photo | null;
  priceLevel: number;
  medianRent: number;
  medianIncome: number;
  summary: string;
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function summaryLine(name: string, level: number, rent: number) {
  const diff = Math.round(Math.abs(level - 100) * 10) / 10;
  const levelText = diff < 1 ? "about at the US average" : `${diff.toFixed(1)}% ${level > 100 ? "above" : "below"} the US average`;
  const rentGap = pctDiff(rent, US_ACS.medianRent);
  const rentText = Math.abs(rentGap) < 2 ? "close to the US median" : `${Math.abs(rentGap)}% ${rentGap > 0 ? "above" : "below"} the US median of ${usd.format(US_ACS.medianRent)}`;
  return `Prices in ${name} are ${levelText}; median rent is ${rentText}.`;
}

export function citySummary(c: City): PlaceSummary {
  const acs = c.cityAcs ?? c.metro.acs;
  return {
    kind: "city",
    slug: c.slug,
    name: c.cityName,
    sub: c.stateCode,
    href: `/city/${c.slug}/`,
    compareHref: compareToolHref(c.slug),
    photo: lite(cityHero(c.slug)),
    priceLevel: c.metro.rpp.all,
    medianRent: acs.medianRent,
    medianIncome: acs.medianIncome,
    summary: summaryLine(c.cityName, c.metro.rpp.all, acs.medianRent)
  };
}

export function stateSummary(s: State): PlaceSummary {
  return {
    kind: "state",
    slug: s.slug,
    name: s.name,
    sub: s.code,
    href: `/state/${s.slug}/`,
    compareHref: "/compare/",
    photo: lite(stateHero(s.slug)),
    priceLevel: s.rpp.all,
    medianRent: s.acs.medianRent,
    medianIncome: s.acs.medianIncome,
    summary: summaryLine(s.name, s.rpp.all, s.acs.medianRent)
  };
}
