/**
 * Every dataset RentX publishes numbers from. Pages cite these by key, so the name, year and link
 * shown under a table always match the data actually used.
 */
export type Source = {
  key: string;
  /** Full citation. */
  name: string;
  /** Short label for "Source:" lines. */
  short: string;
  /** Data year or period covered. */
  period: string;
  /** Landing page at the publishing agency. */
  url: string;
  /** What RentX takes from it. */
  usedFor: string;
};

export const SOURCES = {
  bea: {
    key: "bea",
    name: "U.S. Bureau of Economic Analysis, Regional Price Parities by State and Metro Area (tables SARPP and MARPP)",
    short: "BEA Regional Price Parities 2025",
    period: "2025 (released December 10, 2026)",
    url: "https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area",
    usedFor: "Overall price level and the goods, housing (rents), utilities and other-services price levels, US = 100."
  },
  acs: {
    key: "acs",
    name: "U.S. Census Bureau, American Community Survey 5-Year Estimates, 2020–2024 (tables B25064, B25077, B19013)",
    short: "Census ACS 5-year 2020–2024",
    period: "2020–2024, in 2024 inflation-adjusted dollars",
    url: "https://www.census.gov/programs-surveys/acs/data/summary-file.html",
    usedFor: "Median gross rent, median home value and median household income for the US, states, metro areas and cities."
  },
  hud: {
    key: "hud",
    name: "U.S. Department of Housing and Urban Development, Fair Market Rents, fiscal year 2027 (revised fiscal year 2026 where HUD kept those rents in effect)",
    short: "HUD Fair Market Rents",
    period: "Fiscal year 2027, in effect from October 1, 2026",
    url: "https://www.huduser.gov/portal/datasets/fmr.html",
    usedFor: "Fair Market Rents by number of bedrooms on city pages."
  },
  popest: {
    key: "popest",
    name: "U.S. Census Bureau, Population Estimates Program, Vintage 2024 metropolitan area totals",
    short: "Census population estimates, July 1, 2024",
    period: "July 1, 2024",
    url: "https://www.census.gov/data/tables/time-series/demo/popest/2020s-total-metro-and-micro-statistical-areas.html",
    usedFor: "Choosing the 100 largest metro areas and their population ranks."
  },
  gazetteer: {
    key: "gazetteer",
    name: "U.S. Census Bureau, 2024 Gazetteer Files (places)",
    short: "Census 2024 Gazetteer",
    period: "2024",
    url: "https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html",
    usedFor: "Map coordinates for each city."
  }
} satisfies Record<string, Source>;

export type SourceKey = keyof typeof SOURCES;

/** data.census.gov links for each ACS table, for inline citations. */
export const ACS_TABLE_URLS = {
  rent: "https://data.census.gov/table/ACSDT5Y2024.B25064",
  homeValue: "https://data.census.gov/table/ACSDT5Y2024.B25077",
  income: "https://data.census.gov/table/ACSDT5Y2024.B19013",
  taxes: "https://data.census.gov/table/ACSDT5Y2024.B25103",
  commute: "https://data.census.gov/table/ACSDT5Y2024.B08013",
  commuteWorkers: "https://data.census.gov/table/ACSDT5Y2024.B08303",
  burden: "https://data.census.gov/table/ACSDT5Y2024.B25070",
  householdSize: "https://data.census.gov/table/ACSDT5Y2024.B25010"
} as const;
