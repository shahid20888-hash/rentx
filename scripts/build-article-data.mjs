/**
 * Builds lib/generated/article-data.json: the tables used in data articles, computed from source files only.
 *
 *   npm run data            (places.json first)
 *   python scripts/extract-sources.py
 *   node scripts/build-article-data.mjs
 *
 * Inputs: lib/generated/places.json (BEA + Census ACS 2020-2024), data/raw/naic/ho4-average-premium-2023.csv,
 * data/raw/dol/ndcp-state-2023.csv, data/raw/irs/standard-mileage-rates.csv.
 * Each table carries its caption, column labels, rows and source line; MDX renders them with <DataTable id="..." />.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const places = JSON.parse(fs.readFileSync(path.join(ROOT, "lib", "generated", "places.json"), "utf8"));
const readCsv = (rel) => {
  const [head, ...lines] = fs.readFileSync(path.join(ROOT, rel), "utf8").trim().split(/\r?\n/);
  const cols = head.split(",");
  return lines.map((l) => {
    const cells = [];
    let cur = "";
    let q = false;
    for (const ch of l) {
      if (ch === '"') q = !q;
      else if (ch === "," && !q) {
        cells.push(cur);
        cur = "";
      } else cur += ch;
    }
    cells.push(cur);
    return Object.fromEntries(cols.map((c, i) => [c, cells[i]]));
  });
};

const usd = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
const pct = (n, d = 1) => `${n.toFixed(d)}%`;
const US = places.us.acs;
const states = places.states;
const stateLink = (s) => ({ text: s.name, href: `/state/${s.slug}/` });
const cityLink = (c) => ({ text: `${c.cityName}, ${c.stateCode}`, href: `/city/${c.slug}/` });
const ACS = "Census Bureau, American Community Survey 5-year estimates, 2020–2024";

const tables = {};
const facts = {};
const top = (arr, n, key, dir = "desc") => [...arr].sort((a, b) => (dir === "desc" ? key(b) - key(a) : key(a) - key(b))).slice(0, n);

// ---------- 0. Rent by state (ACS median gross rent, BEA housing price level) ----------
const RPP_YEAR = places.latestRppYear;
const rentStates = states.filter((s) => s.acs.medianRent);
const rentCols = ["State", "Median gross rent / month", "BEA rents price level (US = 100)", "Median renter's rent as % of income", "Renters paying 30%+ of income"];
const rentRow = (s) => [
  stateLink(s),
  usd(s.acs.medianRent),
  s.rpp.housing.toFixed(1),
  s.acs.medianRentShareOfIncome != null ? pct(s.acs.medianRentShareOfIncome) : "No data",
  s.acs.rentBurdenedShare != null ? pct(s.acs.rentBurdenedShare) : "No data"
];
const rentSource = `${ACS}, tables B25064 (median gross rent), B25071 (median gross rent as a percentage of household income) and B25070 (rent burden); Bureau of Economic Analysis, Regional Price Parities ${RPP_YEAR}, rents index.`;
tables["rent-states-cheapest"] = { caption: "The 10 states with the lowest median rent", columns: rentCols, rows: top(rentStates, 10, (s) => s.acs.medianRent, "asc").map(rentRow), source: rentSource };
tables["rent-states-priciest"] = { caption: "The 10 states with the highest median rent", columns: rentCols, rows: top(rentStates, 10, (s) => s.acs.medianRent).map(rentRow), source: rentSource };
tables["rent-states-all"] = {
  caption: "Median rent in every state, cheapest first",
  columns: rentCols,
  rows: top(rentStates, rentStates.length, (s) => s.acs.medianRent, "asc").map(rentRow),
  source: rentSource
};
const rentShareCols = ["State", "Median renter's rent as % of income", "Median gross rent / month", "Median household income (all households)"];
const shareStates = rentStates.filter((s) => s.acs.medianRentShareOfIncome != null);
const shareRow = (s) => [stateLink(s), pct(s.acs.medianRentShareOfIncome), usd(s.acs.medianRent), usd(s.acs.medianIncome)];
tables["rent-states-lowest-share"] = {
  caption: "Where rent takes the smallest share of renters' income",
  columns: rentShareCols,
  rows: top(shareStates, 10, (s) => s.acs.medianRentShareOfIncome, "asc").map(shareRow),
  source: `${ACS}, tables B25071, B25064 and B19013.`
};
facts.rent = {
  us: { medianRent: US.medianRent, share: US.medianRentShareOfIncome, burdened: US.rentBurdenedShare },
  rppYear: RPP_YEAR,
  all: Object.fromEntries(rentStates.map((s) => [s.slug, { rent: s.acs.medianRent, housing: s.rpp.housing, share: s.acs.medianRentShareOfIncome, income: s.acs.medianIncome }]))
};

// ---------- 1. Property taxes ----------
const ptax = states
  .filter((s) => s.acs.medianRealEstateTaxes && s.acs.medianHomeValue)
  .map((s) => ({ s, tax: s.acs.medianRealEstateTaxes, value: s.acs.medianHomeValue, ratio: (s.acs.medianRealEstateTaxes / s.acs.medianHomeValue) * 100 }));
const ptaxRow = (r) => [stateLink(r.s), usd(r.tax), usd(r.value), pct(r.ratio, 2)];
const ptaxCols = ["State", "Median tax paid / year", "Median home value", "Tax as % of value"];
const ptaxSource = `${ACS}, tables B25103 and B25077. The percentage is RentX's ratio of the two medians, not a legal tax rate.`;
tables["ptax-highest-ratio"] = { caption: "Highest property tax relative to home value", columns: ptaxCols, rows: top(ptax, 10, (r) => r.ratio).map(ptaxRow), source: ptaxSource };
tables["ptax-lowest-ratio"] = { caption: "Lowest property tax relative to home value", columns: ptaxCols, rows: top(ptax, 10, (r) => r.ratio, "asc").map(ptaxRow), source: ptaxSource };
tables["ptax-highest-bill"] = { caption: "Largest median property tax bills", columns: ptaxCols, rows: top(ptax, 10, (r) => r.tax).map(ptaxRow), source: ptaxSource };
tables["ptax-all"] = { caption: "Median property tax paid and home value, every state and DC", columns: ptaxCols, rows: [...ptax].sort((a, b) => a.s.name.localeCompare(b.s.name)).map(ptaxRow), source: ptaxSource };
facts.ptax = { usTax: US.medianRealEstateTaxes, usValue: US.medianHomeValue, usRatio: (US.medianRealEstateTaxes / US.medianHomeValue) * 100, all: Object.fromEntries(ptax.map((r) => [r.s.slug, { tax: r.tax, value: r.value, ratio: +r.ratio.toFixed(2) }])) };

// ---------- 2. Commute ----------
const mileage = readCsv("data/raw/irs/standard-mileage-rates.csv");
const metros = new Map();
for (const c of places.cities) if (!metros.has(c.metro.code)) metros.set(c.metro.code, c);
const commute = [...metros.values()]
  .filter((c) => c.metro.acs.meanCommuteMinutes)
  .map((c) => ({ c, min: c.metro.acs.meanCommuteMinutes, hours: Math.round((c.metro.acs.meanCommuteMinutes * 2 * 250) / 60) }));
const commuteRow = (r) => [cityLink(r.c), r.c.metro.name, `${r.min.toFixed(1)} min`, `${r.hours} hours`];
const commuteCols = ["City", "Metro area", "Average one-way commute", "Hours a year (250 workdays)"];
const commuteSource = `${ACS}, tables B08013 (aggregate travel time) and B08303 (workers who do not work from home); metro-area averages.`;
tables["commute-longest"] = { caption: "Longest average commutes among the largest metros", columns: commuteCols, rows: top(commute, 10, (r) => r.min).map(commuteRow), source: commuteSource };
tables["commute-shortest"] = { caption: "Shortest average commutes among the largest metros", columns: commuteCols, rows: top(commute, 10, (r) => r.min, "asc").map(commuteRow), source: commuteSource };
tables["irs-mileage"] = {
  caption: "IRS standard mileage rate for business use",
  columns: ["Period", "Cents per mile", "IRS notice"],
  rows: mileage.map((m) => [m.period, m.business_cents, m.source]),
  source: "Internal Revenue Service, Standard mileage rates (irs.gov), retrieved December 1, 2026."
};
facts.commute = { us: US.meanCommuteMinutes, metros: commute.length, irsLatest: mileage[0], all: Object.fromEntries(commute.map((r) => [r.c.slug, r.min])) };

// ---------- 3. Rent burden ----------
const burdenStates = states.filter((s) => s.acs.rentBurdenedShare != null).map((s) => ({ s, b30: s.acs.rentBurdenedShare, b50: s.acs.severelyRentBurdenedShare, med: s.acs.medianRentShareOfIncome }));
const burdenRow = (r) => [stateLink(r.s), pct(r.b30), pct(r.b50), pct(r.med)];
const burdenCols = ["State", "Renters paying 30%+ of income", "Paying 50%+", "Median rent as % of income"];
const burdenSource = `${ACS}, tables B25070 and B25071. Shares exclude households for which the ratio cannot be computed.`;
tables["burden-states-highest"] = { caption: "States where the most renters are cost-burdened", columns: burdenCols, rows: top(burdenStates, 10, (r) => r.b30).map(burdenRow), source: burdenSource };
tables["burden-states-lowest"] = { caption: "States where the fewest renters are cost-burdened", columns: burdenCols, rows: top(burdenStates, 10, (r) => r.b30, "asc").map(burdenRow), source: burdenSource };
const burdenMetros = [...metros.values()].filter((c) => c.metro.acs.rentBurdenedShare != null).map((c) => ({ c, b30: c.metro.acs.rentBurdenedShare, b50: c.metro.acs.severelyRentBurdenedShare, rent: c.metro.acs.medianRent }));
const bmRow = (r) => [cityLink(r.c), pct(r.b30), pct(r.b50), usd(r.rent)];
const bmCols = ["Metro (main city)", "Renters paying 30%+", "Paying 50%+", "Median gross rent"];
tables["burden-metros-highest"] = { caption: "Large metros with the highest share of cost-burdened renters", columns: bmCols, rows: top(burdenMetros, 10, (r) => r.b30).map(bmRow), source: `${burdenSource} Metro-area figures.` };
tables["burden-metros-lowest"] = { caption: "Large metros with the lowest share of cost-burdened renters", columns: bmCols, rows: top(burdenMetros, 10, (r) => r.b30, "asc").map(bmRow), source: `${burdenSource} Metro-area figures.` };
const EXAMPLE_INCOME = 60000;
const exampleMetros = ["wichita-ks", "pittsburgh-pa", "houston-tx", "miami-fl", "san-francisco-ca", "san-jose-ca"].map((s) => places.cities.find((c) => c.slug === s));
tables["rent-income-60k"] = {
  caption: "Median rent against a $60,000 household income",
  columns: ["Metro (main city)", "Median gross rent / month", "Share of a $60,000 income", "Income needed at 30%"],
  rows: exampleMetros.map((c) => [cityLink(c), usd(c.metro.acs.medianRent), pct(((c.metro.acs.medianRent * 12) / EXAMPLE_INCOME) * 100), usd((c.metro.acs.medianRent * 12) / 0.3)]),
  source: `${ACS}, table B25064 (median gross rent, metro areas). Income needed = monthly rent x 12 / 0.30.`
};
facts.burden = { us30: US.rentBurdenedShare, us50: US.severelyRentBurdenedShare, usMedian: US.medianRentShareOfIncome, metros: burdenMetros.length };

// ---------- 4. Childcare ----------
const ndcp = readCsv("data/raw/dol/ndcp-state-2023.csv");
const care = ndcp
  .map((r) => ({ r, s: states.find((s) => s.name === r.state) }))
  .filter(({ r, s }) => s && r.infant_center !== "" && s.acs.medianFamilyIncome)
  .map(({ r, s }) => ({
    s,
    infant: +r.infant_center,
    infantHome: +r.infant_home,
    preschool: +r.preschool_center,
    school: +r.schoolage_center,
    share: (+r.infant_center / s.acs.medianFamilyIncome) * 100,
    income: s.acs.medianFamilyIncome
  }));
const careRow = (r) => [stateLink(r.s), usd(r.infant), usd(r.preschool), usd(r.income), pct(r.share)];
const careCols = ["State", "Infant, center / year", "Preschool, center / year", "Median family income", "Infant care as % of income"];
const careSource =
  "U.S. Department of Labor, Women's Bureau, National Database of Childcare Prices, 2018 and 2023 state-level estimates (median prices from the 2016–2018 market rate surveys, in 2023 dollars); median family income: Census ACS 2020–2024, table B19113. Colorado, the District of Columbia, Indiana and New Mexico are not reported.";
tables["childcare-highest"] = { caption: "Highest share of family income for full-time infant care in a center", columns: careCols, rows: top(care, 10, (r) => r.share).map(careRow), source: careSource };
tables["childcare-lowest"] = { caption: "Lowest share of family income for full-time infant care in a center", columns: careCols, rows: top(care, 10, (r) => r.share, "asc").map(careRow), source: careSource };
facts.childcare = { states: care.length, all: Object.fromEntries(care.map((r) => [r.s.slug, { infant: r.infant, infantHome: r.infantHome, preschool: r.preschool, school: r.school, income: r.income, share: +r.share.toFixed(1) }])) };

// ---------- 5. Renters insurance ----------
const naic = readCsv("data/raw/naic/ho4-average-premium-2023.csv");
const cw = naic.find((r) => r.state === "Countrywide");
const ins = naic
  .filter((r) => r.state !== "Countrywide")
  .map((r) => ({ r, s: states.find((s) => s.name === r.state) }))
  .filter(({ s }) => s)
  .map(({ r, s }) => ({ s, prem: +r.ho4_avg_premium, monthly: +r.ho4_avg_premium / 12, rentShare: (+r.ho4_avg_premium / (s.acs.medianRent * 12)) * 100 }));
const insRow = (r) => [stateLink(r.s), usd(r.prem), `$${r.monthly.toFixed(2)}`, pct(r.rentShare, 2)];
const insCols = ["State", "Average HO-4 premium / year", "Per month", "As % of a year's median rent"];
const insSource =
  "NAIC, Dwelling Fire, Homeowners Owner-Occupied, and Homeowners Tenant and Condominium/Cooperative Unit Owner's Insurance Report: Data for 2023 (July 2026), Table 5; median gross rent: Census ACS 2020–2024, B25064.";
tables["renters-insurance-highest"] = { caption: "Highest average renters insurance premiums, 2023", columns: insCols, rows: top(ins, 10, (r) => r.prem).map(insRow), source: insSource };
tables["renters-insurance-lowest"] = { caption: "Lowest average renters insurance premiums, 2023", columns: insCols, rows: top(ins, 10, (r) => r.prem, "asc").map(insRow), source: insSource };
const bands = readCsv("data/raw/naic/ho4-by-coverage-2023-countrywide.csv");
const bandTotal = bands.reduce((n, b) => n + +b.ho4_policy_years, 0);
tables["renters-insurance-by-coverage"] = {
  caption: "US renters insurance (HO-4) by amount of personal property coverage, 2023",
  columns: ["Coverage amount", "Average premium / year", "Share of renters policies"],
  rows: bands.map((b) => [b.coverage, usd(+b.ho4_avg_premium), pct((+b.ho4_policy_years / bandTotal) * 100)]),
  source: "NAIC, Dwelling Fire, Homeowners Owner-Occupied, and Homeowners Tenant and Condominium/Cooperative Unit Owner's Insurance Report: Data for 2023 (July 2026), Table 5, countrywide. Shares are of HO-4 policy-years (exposures)."
};
// Every state, cheapest first, with a competition rank (equal premiums share a rank).
const NAIC_URL = "https://content.naic.org/sites/default/files/publication-hmr-zu-homeowners-report.pdf";
const insSorted = [...ins].sort((a, b) => a.prem - b.prem || a.s.name.localeCompare(b.s.name));
const insRank = new Map(insSorted.map((r) => [r.s.slug, insSorted.findIndex((x) => x.prem === r.prem) + 1]));
tables["renters-insurance-all"] = {
  caption: "Average renters insurance (HO-4) premium, every state and DC, 2023",
  columns: ["State", "Average premium / year", "Per month (year ÷ 12)", "Rank (1 = cheapest)"],
  rows: insSorted.map((r) => [stateLink(r.s), usd(r.prem), `$${r.monthly.toFixed(2)}`, String(insRank.get(r.s.slug))]),
  source: "NAIC, Dwelling Fire, Homeowners Owner-Occupied, and Homeowners Tenant and Condominium/Cooperative Unit Owner's Insurance Report: Data for 2023 (July 2026), Table 5. Per month is the annual average divided by 12."
};
// Renters premium against a year of the state's median gross rent (NAIC 2023 premium, ACS 2020–2024 rent).
const insShareCols = ["State", "Average renters premium / year", "Median gross rent / year", "Premium as % of rent"];
const insShareRow = (r) => [stateLink(r.s), usd(r.prem), usd(r.s.acs.medianRent * 12), pct(r.rentShare, 2)];
tables["ins-rent-share-highest"] = { caption: "Where renters insurance is the largest share of rent", columns: insShareCols, rows: top(ins, 8, (r) => r.rentShare).map(insShareRow), source: insSource };
tables["ins-rent-share-lowest"] = { caption: "Where renters insurance is the smallest share of rent", columns: insShareCols, rows: top(ins, 8, (r) => r.rentShare, "asc").map(insShareRow), source: insSource };

facts.insurance = {
  year: 2023,
  sourceUrl: NAIC_URL,
  us: +cw.ho4_avg_premium,
  usPolicyYears: +cw.ho4_policy_years,
  all: Object.fromEntries(ins.map((r) => [r.s.slug, r.prem])),
  rank: Object.fromEntries(insRank),
  count: ins.length
};
// The same figures as a standalone data file, with the year and the source: public/data/ (served at
// rentx.us/data/naic-ho4.json for the Dataset schema) and a copy in data/ next to the raw files.
fs.mkdirSync(path.join(ROOT, "public", "data"), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, "public", "data", "naic-ho4.json"),
  JSON.stringify(
    {
      dataset: "Average renters insurance (HO-4) premium by state",
      dataYear: 2023,
      published: "July 2026",
      source: "NAIC, Dwelling Fire, Homeowners Owner-Occupied, and Homeowners Tenant and Condominium/Cooperative Unit Owner's Insurance Report: Data for 2023, Table 5",
      sourceUrl: NAIC_URL,
      extractedFrom: "data/raw/naic/ho4-average-premium-2023.csv",
      note: "Average premium = written premium / written exposures (policy-years). Per month = annual / 12.",
      countrywide: { annualPremium: +cw.ho4_avg_premium, monthlyPremium: +(+cw.ho4_avg_premium / 12).toFixed(2), policyYears: +cw.ho4_policy_years },
      states: insSorted.map((r) => ({
        state: r.s.name,
        code: r.s.code,
        slug: r.s.slug,
        annualPremium: r.prem,
        monthlyPremium: +r.monthly.toFixed(2),
        rankCheapest: insRank.get(r.s.slug)
      }))
    },
    null,
    1
  ) + "\n"
);
fs.copyFileSync(path.join(ROOT, "public", "data", "naic-ho4.json"), path.join(ROOT, "data", "naic-ho4.json"));

// ---------- 6. Commute time bands (city pages) ----------
// ACS 2020-2024 B08303: workers 16+ who do not work from home, by one-way travel time to work.
const STATE_FIPS = { "01": "AL", "02": "AK", "04": "AZ", "05": "AR", "06": "CA", "08": "CO", "09": "CT", "10": "DE", "11": "DC", "12": "FL", "13": "GA", "15": "HI", "16": "ID", "17": "IL", "18": "IN", "19": "IA", "20": "KS", "21": "KY", "22": "LA", "23": "ME", "24": "MD", "25": "MA", "26": "MI", "27": "MN", "28": "MS", "29": "MO", "30": "MT", "31": "NE", "32": "NV", "33": "NH", "34": "NJ", "35": "NM", "36": "NY", "37": "NC", "38": "ND", "39": "OH", "40": "OK", "41": "OR", "42": "PA", "44": "RI", "45": "SC", "46": "SD", "47": "TN", "48": "TX", "49": "UT", "50": "VT", "51": "VA", "53": "WA", "54": "WV", "55": "WI", "56": "WY" };
const b08303 = fs.readFileSync(path.join(ROOT, "data", "raw", "acs", "acsdt5y2024-b08303.psv"), "utf8").trim().split(/\r?\n/);
const b08303Head = b08303[0].split("|");
const col = (name) => b08303Head.indexOf(name);
const bandsOf = (cells) => {
  const v = (k) => +cells[col(`B08303_E${String(k).padStart(3, "0")}`)];
  const total = v(1);
  const sum = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => v(from + i)).reduce((a, b) => a + b, 0);
  const share = (n) => +((n / total) * 100).toFixed(1);
  // Bands: <15 min (002-004), 15-29 (005-007), 30-44 (008-010), 45-59 (011), 60+ (012-013).
  return { workers: total, under15: share(sum(2, 4)), from15to29: share(sum(5, 7)), from30to44: share(sum(8, 10)), from45to59: share(v(11)), over60: share(sum(12, 13)) };
};
const commuteBands = { us: null, states: {}, metros: {} };
const metroCodes = new Set(places.cities.map((c) => c.metro.code));
for (const line of b08303.slice(1)) {
  const cells = line.split("|");
  const geo = cells[0];
  if (geo === "0100000US") commuteBands.us = bandsOf(cells);
  else if (geo.startsWith("0400000US") && STATE_FIPS[geo.slice(9)]) commuteBands.states[STATE_FIPS[geo.slice(9)]] = bandsOf(cells);
  else if (geo.startsWith("310M700US") && metroCodes.has(geo.slice(9))) commuteBands.metros[geo.slice(9)] = bandsOf(cells);
}
facts.commuteBands = { source: "Census Bureau, American Community Survey 5-year estimates 2020–2024, table B08303", ...commuteBands };

// ---------- 7. Salary comparison: BEA price levels in the 30 largest metros ----------
// Newest BEA release (December 10, 2026: new 2025 statistics, revised 2021-2024). The rest of the site
// still uses the previous release (data year 2024, places.json), so this table keeps its own raw file.
const RPP30_YEAR = 2025;
const RPP30_URL = "https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area";
const RPP30_RAW = "data/raw/bea/MARPP_MSA_2008_2025.csv";
const rppCells = (line) => [...line.matchAll(/(?:^|,)(?:\s*"([^"]*)"|([^,]*))/g)].map((m) => (m[1] ?? m[2]).trim());
const rppLines = fs.readFileSync(path.join(ROOT, RPP30_RAW), "latin1").split(/\r?\n/);
const rppCol = rppCells(rppLines[0]).indexOf(String(RPP30_YEAR));
const rpp30 = new Map(); // CBSA code -> { "1": all items, "3": rents }
for (const line of rppLines.slice(1)) {
  const c = rppCells(line);
  const v = c[rppCol] === undefined || c[rppCol] === "" ? NaN : Number(c[rppCol]);
  if (!/^\d{5}$/.test(c[0]) || !Number.isFinite(v)) continue;
  if (!rpp30.has(c[0])) rpp30.set(c[0], {});
  rpp30.get(c[0])[c[4]] = Math.round(v * 10) / 10;
}
const salaryMetros = [...metros.values()]
  .sort((a, b) => a.metro.popRank - b.metro.popRank)
  .slice(0, 30)
  .map((c) => ({ c, all: rpp30.get(c.metro.code)?.["1"], rents: rpp30.get(c.metro.code)?.["3"] }))
  .filter((r) => r.all !== undefined && r.rents !== undefined) // no value published: leave the metro out
  .sort((a, b) => b.all - a.all || a.c.cityName.localeCompare(b.c.cityName));
tables["salary-30-metros"] = {
  caption: `Price levels and equivalent pay in the ${salaryMetros.length} largest US metros, ${RPP30_YEAR}`,
  columns: ["Metro area (main city)", "All items (US = 100)", "Rents (US = 100)", "Equals $75,000 at US-average prices"],
  rows: salaryMetros.map((r) => [cityLink(r.c), r.all.toFixed(1), r.rents.toFixed(1), usd((75000 * r.all) / 100)]),
  source: `Bureau of Economic Analysis, Regional Price Parities by metropolitan area, ${RPP30_YEAR} (released December 10, 2026), rounded to one decimal. Last column: RentX calculation, $75,000 × all items ÷ 100. Metros: the ${salaryMetros.length} largest by Census Bureau population estimate, Vintage 2024.`
};
const rpp30Json =
  JSON.stringify(
    {
      dataset: `Regional Price Parities, ${salaryMetros.length} largest US metropolitan areas`,
      dataYear: RPP30_YEAR,
      published: "December 10, 2026",
      source: "U.S. Bureau of Economic Analysis, Regional Price Parities by MSA (table MARPP)",
      sourceUrl: RPP30_URL,
      downloadUrl: "https://apps.bea.gov/regional/zip/MARPP.zip",
      extractedFrom: RPP30_RAW,
      note: "Index, US = 100. BEA values rounded to one decimal. Metros are the 30 largest by Census Bureau population estimate, Vintage 2024.",
      metros: salaryMetros.map((r) => ({
        city: `${r.c.cityName}, ${r.c.stateCode}`,
        slug: r.c.slug,
        cbsa: r.c.metro.code,
        metro: r.c.metro.name,
        populationRank: r.c.metro.popRank,
        allItems: r.all,
        rents: r.rents
      }))
    },
    null,
    1
  ) + "\n";
for (const dir of [["data"], ["public", "data"]]) fs.writeFileSync(path.join(ROOT, ...dir, "bea-rpp-30-metros.json"), rpp30Json);

const out = path.join(ROOT, "lib", "generated", "article-data.json");
fs.writeFileSync(out, JSON.stringify({ generatedFrom: "scripts/build-article-data.mjs", tables, facts }, null, 1) + "\n");
console.log(`Wrote ${path.relative(ROOT, out)}: ${Object.keys(tables).length} tables`);
