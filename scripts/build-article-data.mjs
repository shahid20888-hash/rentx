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
facts.insurance = { us: +cw.ho4_avg_premium, usPolicyYears: +cw.ho4_policy_years, all: Object.fromEntries(ins.map((r) => [r.s.slug, r.prem])) };

const out = path.join(ROOT, "lib", "generated", "article-data.json");
fs.writeFileSync(out, JSON.stringify({ generatedFrom: "scripts/build-article-data.mjs", tables, facts }, null, 1) + "\n");
console.log(`Wrote ${path.relative(ROOT, out)}: ${Object.keys(tables).length} tables`);
