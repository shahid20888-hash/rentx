/**
 * Builds lib/generated/places.json from the public source files in data/raw/.
 *
 *   node scripts/build-data.mjs
 *
 * Inputs (see data/README.md for where each file comes from):
 *   data/raw/bea/SARPP_STATE_2008_2025.csv     BEA Regional Price Parities, states
 *   data/raw/bea/MARPP_MSA_2008_2025.csv       BEA Regional Price Parities, metro areas
 *   data/raw/acs/acsdt5y2024-b25064.psv        ACS 5-year 2020-2024, median gross rent
 *   data/raw/acs/acsdt5y2024-b25077.psv        ACS 5-year 2020-2024, median home value
 *   data/raw/acs/acsdt5y2024-b19013.psv        ACS 5-year 2020-2024, median household income
 *   data/raw/census/cbsa-est2024-metros.csv    Census population estimates, Vintage 2024
 *   data/raw/census/gaz2024-places.tsv         Census 2024 Gazetteer, places (lat/lng)
 *
 * No value in the output is typed in by hand: every number is read from these files.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const raw = (...p) => path.join(ROOT, "data", "raw", ...p);

const TOP_METROS = 100;
const LATEST = 2025; // newest year in the BEA files above
const RPP_YEARS = Array.from({ length: LATEST - 2008 + 1 }, (_, i) => 2008 + i);

const STATE_CODES = {
  "01": "AL", "02": "AK", "04": "AZ", "05": "AR", "06": "CA", "08": "CO", "09": "CT", "10": "DE", "11": "DC",
  "12": "FL", "13": "GA", "15": "HI", "16": "ID", "17": "IL", "18": "IN", "19": "IA", "20": "KS", "21": "KY",
  "22": "LA", "23": "ME", "24": "MD", "25": "MA", "26": "MI", "27": "MN", "28": "MS", "29": "MO", "30": "MT",
  "31": "NE", "32": "NV", "33": "NH", "34": "NJ", "35": "NM", "36": "NY", "37": "NC", "38": "ND", "39": "OH",
  "40": "OK", "41": "OR", "42": "PA", "44": "RI", "45": "SC", "46": "SD", "47": "TN", "48": "TX", "49": "UT",
  "50": "VT", "51": "VA", "53": "WA", "54": "WV", "55": "WI", "56": "WY"
};

/**
 * Where the first city in a metro's official name is not a plain "X city" place in the Gazetteer,
 * or a different display name reads better. Keys are the first city in the metro title.
 */
const PLACE_OVERRIDES = {
  "Urban Honolulu": { display: "Honolulu", place: "Urban Honolulu CDP" },
  "Boise City": { display: "Boise", place: "Boise City city" },
  Nashville: { display: "Nashville", place: "Nashville-Davidson metropolitan government (balance)" },
  "Louisville/Jefferson County": { display: "Louisville", place: "Louisville/Jefferson County metro government (balance)" },
  Augusta: { display: "Augusta", place: "Augusta-Richmond County consolidated government (balance)" },
  Indianapolis: { display: "Indianapolis", place: "Indianapolis city (balance)" },
  "Kiryas Joel": { display: "Poughkeepsie", place: "Poughkeepsie city" }
};
/**
 * The Gazetteer gives each place's internal point. San Francisco's land area includes the Farallon
 * Islands, which pulls that point into the Pacific, so the map is centred on City Hall instead.
 */
const COORD_OVERRIDES = { "san-francisco-ca": { lat: 37.7793, lng: -122.4193 } };

/** Metro titles where the first city itself contains a hyphen. */
const HYPHENATED_CITIES = ["Winston-Salem"];

/** Cities RentX already published that are not the first-named city of a top-100 metro. */
const EXTRA_CITIES = [
  { cityName: "Cambridge", stateCode: "MA", cbsa: "14460", place: "Cambridge city" },
  { cityName: "Boulder", stateCode: "CO", cbsa: "14500", place: "Boulder city" }
];

// ---------- helpers ----------
function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

function slugify(v) {
  return v.trim().toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const round1 = (n) => Math.round(n * 10) / 10;

// ---------- BEA RPP ----------
const RPP_LINES = { 1: "all", 2: "goods", 3: "housing", 4: "utilities", 5: "otherServices" };

function readRpp(file) {
  const lines = fs.readFileSync(raw("bea", file), "latin1").split(/\r?\n/);
  const header = parseCsvLine(lines[0]);
  const yearIdx = Object.fromEntries(RPP_YEARS.map((y) => [y, header.indexOf(String(y))]));
  const byFips = new Map();
  for (const line of lines.slice(1)) {
    if (!line.startsWith(' "') && !line.startsWith('"0') && !/^\s*"\d/.test(line)) continue;
    const cols = parseCsvLine(line);
    const fips = cols[0];
    const lineCode = Number(cols[4]);
    const key = RPP_LINES[lineCode];
    if (!key) continue;
    const series = {};
    for (const y of RPP_YEARS) {
      const v = Number(cols[yearIdx[y]]);
      if (Number.isFinite(v) && cols[yearIdx[y]] !== "(NA)") series[y] = round1(v);
    }
    const entry = byFips.get(fips) ?? { name: cols[1], series: {} };
    entry.series[key] = series;
    byFips.set(fips, entry);
  }
  return byFips;
}

function rppSnapshot(entry) {
  const s = entry.series;
  return {
    all: s.all[LATEST],
    goods: s.goods[LATEST],
    housing: s.housing[LATEST],
    utilities: s.utilities[LATEST],
    otherServices: s.otherServices[LATEST]
  };
}

function rppHistory(entry) {
  return Object.fromEntries(
    RPP_YEARS.filter((y) => entry.series.all[y] !== undefined).map((y) => [y, { all: entry.series.all[y], housing: entry.series.housing[y] }])
  );
}

// ---------- ACS ----------
function readAcs(table) {
  const lines = fs.readFileSync(raw("acs", `acsdt5y2024-${table}.psv`), "utf8").split(/\r?\n/);
  const map = new Map();
  for (const line of lines.slice(1)) {
    if (!line) continue;
    const [geo, est, moe] = line.split("|");
    const v = Number(est);
    // Census marks suppressed or top-coded cells with negative sentinels or text; skip those.
    if (!Number.isFinite(v) || v <= 0) continue;
    map.set(geo, { value: v, moe: Number(moe) });
  }
  return map;
}

const ACS = { rent: readAcs("b25064"), homeValue: readAcs("b25077"), income: readAcs("b19013") };

/** Multi-column ACS table: GEO_ID -> { B25070_E001: n, ... } (estimates only; suppressed cells dropped). */
function readAcsCols(table) {
  const lines = fs.readFileSync(raw("acs", `acsdt5y2024-${table}.psv`), "utf8").split(/\r?\n/);
  const head = lines[0].split("|");
  const map = new Map();
  for (const line of lines.slice(1)) {
    if (!line) continue;
    const cells = line.split("|");
    const row = {};
    head.forEach((h, i) => {
      if (/_E\d+$/.test(h)) {
        const v = Number(cells[i]);
        if (Number.isFinite(v) && v >= 0) row[h] = v;
      }
    });
    map.set(cells[0], row);
  }
  return map;
}

// Extra ACS 5-year 2020-2024 tables (www2.census.gov table-based summary file):
//   B25103 median real estate taxes paid, B08013 aggregate travel time to work, B08303 workers by travel time
//   (total = workers who did not work from home), B25070 gross rent as a share of household income,
//   B25071 median gross rent as a share of household income, B25010 average household size.
const EXTRA = {
  taxes: readAcsCols("b25103"),
  travelAgg: readAcsCols("b08013"),
  travelWorkers: readAcsCols("b08303"),
  burden: readAcsCols("b25070"),
  burdenMedian: readAcsCols("b25071"),
  hhSize: readAcsCols("b25010"),
  familyIncome: readAcsCols("b19113")
};

function acsExtra(geoId) {
  const tax = EXTRA.taxes.get(geoId)?.B25103_E001;
  const agg = EXTRA.travelAgg.get(geoId)?.B08013_E001;
  const workers = EXTRA.travelWorkers.get(geoId)?.B08303_E001;
  const b = EXTRA.burden.get(geoId);
  const computed = b && b.B25070_E001 - (b.B25070_E011 ?? 0);
  const burdened = b ? (b.B25070_E007 ?? 0) + (b.B25070_E008 ?? 0) + (b.B25070_E009 ?? 0) + (b.B25070_E010 ?? 0) : 0;
  const severe = b?.B25070_E010 ?? 0;
  const median = EXTRA.burdenMedian.get(geoId)?.B25071_E001;
  const size = EXTRA.hhSize.get(geoId)?.B25010_E001;
  const family = EXTRA.familyIncome.get(geoId)?.B19113_E001;
  return {
    medianRealEstateTaxes: tax > 0 ? tax : null,
    meanCommuteMinutes: agg > 0 && workers > 0 ? round1(agg / workers) : null,
    rentBurdenedShare: computed > 0 ? round1((burdened / computed) * 100) : null,
    severelyRentBurdenedShare: computed > 0 ? round1((severe / computed) * 100) : null,
    medianRentShareOfIncome: median > 0 ? median : null,
    avgHouseholdSize: size > 0 ? size : null,
    medianFamilyIncome: family > 0 ? family : null
  };
}

function acsFor(geoId) {
  const rent = ACS.rent.get(geoId);
  const homeValue = ACS.homeValue.get(geoId);
  const income = ACS.income.get(geoId);
  if (!rent || !income) return null;
  return {
    medianRent: rent.value,
    medianHomeValue: homeValue ? homeValue.value : null,
    medianIncome: income.value,
    ...acsExtra(geoId)
  };
}

// ---------- Gazetteer ----------
const places = fs
  .readFileSync(raw("census", "gaz2024-places.tsv"), "utf8")
  .split(/\r?\n/)
  .slice(1)
  .filter(Boolean)
  .map((l) => {
    const [usps, geoid, name, lat, lng] = l.split("\t");
    return { usps, geoid, name, lat: Number(lat), lng: Number(lng) };
  });

function findPlace(stateCode, cityName, exactName) {
  const inState = places.filter((p) => p.usps === stateCode);
  if (exactName) return inState.find((p) => p.name === exactName);
  for (const suffix of ["city", "town", "municipality", "village", "borough", "CDP"]) {
    const hit = inState.find((p) => p.name === `${cityName} ${suffix}`);
    if (hit) return hit;
  }
  return undefined;
}

// ---------- Metros ----------
const metroPop = fs
  .readFileSync(raw("census", "cbsa-est2024-metros.csv"), "utf8")
  .split(/\r?\n/)
  .slice(1)
  .filter(Boolean)
  .map((l) => {
    const [cbsa, name, pop] = parseCsvLine(l);
    return { cbsa, name, population: Number(pop) };
  })
  .sort((a, b) => b.population - a.population)
  .map((m, i) => ({ ...m, popRank: i + 1 }));

const stateRpp = readRpp("SARPP_STATE_2008_2025.csv");
const metroRpp = readRpp("MARPP_MSA_2008_2025.csv");

function firstCity(metroName) {
  const [citiesPart, statesPart] = metroName.split(", ");
  const hyph = HYPHENATED_CITIES.find((c) => citiesPart.startsWith(c));
  const first = hyph ?? citiesPart.split("-")[0];
  return { first, stateCode: statesPart.split("-")[0] };
}

function metroRecord(m) {
  const rpp = metroRpp.get(m.cbsa);
  if (!rpp) throw new Error(`No BEA RPP for metro ${m.cbsa} ${m.name}`);
  const acs = acsFor(`310M700US${m.cbsa}`);
  if (!acs) throw new Error(`No ACS for metro ${m.cbsa} ${m.name}`);
  return {
    code: m.cbsa,
    name: m.name,
    population: m.population,
    popRank: m.popRank,
    rpp: rppSnapshot(rpp),
    rppHistory: rppHistory(rpp),
    acs
  };
}

const cities = [];
const missing = [];

for (const m of metroPop.slice(0, TOP_METROS)) {
  const { first, stateCode } = firstCity(m.name);
  const override = PLACE_OVERRIDES[first];
  const display = override?.display ?? first;
  const place = findPlace(stateCode, display, override?.place);
  if (!place) {
    missing.push(`${first}, ${stateCode} (${m.name})`);
    continue;
  }
  cities.push({ cityName: display, stateCode, placeGeoId: place.geoid, lat: place.lat, lng: place.lng, metro: metroRecord(m) });
}

for (const extra of EXTRA_CITIES) {
  const m = metroPop.find((x) => x.cbsa === extra.cbsa);
  const place = findPlace(extra.stateCode, extra.cityName, extra.place);
  if (!m || !place) {
    missing.push(`${extra.cityName}, ${extra.stateCode}`);
    continue;
  }
  cities.push({ cityName: extra.cityName, stateCode: extra.stateCode, placeGeoId: place.geoid, lat: place.lat, lng: place.lng, metro: metroRecord(m) });
}

// HUD Fair Market Rents by bedroom count, one HUD area per city (scripts/extract-fmr.py).
const fmrBySlug = new Map(
  fs
    .readFileSync(raw("hud", "fmr-cities.csv"), "utf8")
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const m = line.match(/^([^,]+),(\d{4}),"?(.+?)"?,(\d+),(\d+),(\d+),(\d+),(\d+)$/);
      if (!m) throw new Error(`Bad FMR row: ${line}`);
      return [m[1], { year: Number(m[2]), area: m[3], rents: m.slice(4, 9).map(Number) }];
    })
);

const outCities = cities.map((c) => {
  const slug = `${slugify(c.cityName)}-${c.stateCode.toLowerCase()}`;
  const coords = COORD_OVERRIDES[slug] ?? { lat: c.lat, lng: c.lng };
  return {
  cityName: c.cityName,
  stateCode: c.stateCode,
  slug,
  lat: Math.round(coords.lat * 10000) / 10000,
  lng: Math.round(coords.lng * 10000) / 10000,
  metro: c.metro,
  cityAcs: acsFor(`1600000US${c.placeGeoId}`),
  fmr: fmrBySlug.get(slug) ?? null
  };
});

// ---------- States ----------
const outStates = [];
for (const [fips, entry] of stateRpp) {
  if (fips === "00000") continue;
  const code = STATE_CODES[fips.slice(0, 2)];
  if (!code) continue;
  const acs = acsFor(`0400000US${fips.slice(0, 2)}`);
  if (!acs) throw new Error(`No ACS for state ${entry.name}`);
  outStates.push({
    name: entry.name,
    code,
    slug: slugify(entry.name),
    rpp: rppSnapshot(entry),
    rppHistory: rppHistory(entry),
    acs
  });
}

const us = acsFor("0100000US");

const out = {
  generatedAt: new Date().toISOString().slice(0, 10),
  latestRppYear: LATEST,
  acsPeriod: "2020-2024",
  us: { acs: us },
  states: outStates.sort((a, b) => a.name.localeCompare(b.name)),
  cities: outCities
};

const dest = path.join(ROOT, "lib", "generated", "places.json");
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify(out, null, 1) + "\n");

// Small index for the client-side search box, so the full dataset never ships to the browser.
const searchIndex = [
  ...outCities.map((c) => ({ kind: "city", label: `${c.cityName}, ${c.stateCode}`, slug: c.slug })),
  ...outStates.map((s) => ({ kind: "state", label: s.name, code: s.code, slug: s.slug }))
];
fs.writeFileSync(path.join(ROOT, "lib", "generated", "search-index.json"), JSON.stringify(searchIndex) + "\n");

// Compact figures for the in-browser comparison on /compare/ (any pair, no page needed).
const compareIndex = outCities.map((c) => {
  const a = c.cityAcs ?? c.metro.acs;
  return [c.slug, c.cityName, c.stateCode, c.metro.rpp.all, c.metro.rpp.housing, c.metro.rpp.goods, c.metro.rpp.utilities, c.metro.rpp.otherServices, a.medianRent, a.medianIncome, a.medianHomeValue, a.medianRealEstateTaxes ?? null];
});
fs.writeFileSync(path.join(ROOT, "lib", "generated", "compare-index.json"), JSON.stringify(compareIndex) + "\n");

const slugs = new Set();
for (const c of outCities) {
  if (slugs.has(c.slug)) throw new Error(`Duplicate city slug ${c.slug}`);
  slugs.add(c.slug);
}

console.log(`States: ${outStates.length}  Cities: ${outCities.length}  Missing: ${missing.length}`);
if (missing.length) console.log("Missing places:\n  " + missing.join("\n  "));
console.log(`Cities without city-level ACS: ${outCities.filter((c) => !c.cityAcs).map((c) => c.slug).join(", ") || "none"}`);
console.log(`Wrote ${path.relative(ROOT, dest)}`);
