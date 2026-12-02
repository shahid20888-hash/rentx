/**
 * Spot-checks figures on live pages against the raw source files (not the generated JSON).
 *
 *   node scripts/spot-check-numbers.mjs [https://rentx.us]
 *
 * Reads data/raw/ directly (ACS 5-year 2020-2024 tables, BEA RPPs, DOL NDCP, NAIC HO-4), formats each value
 * the way the site does, and checks that it appears on the page. 10 pages: 5 cities, 3 states, 2 articles.
 * Report: docs/audit/numbers-spot-check.md. Exit code 1 on any mismatch.
 */
import { readFileSync, writeFileSync } from "node:fs";

const BASE = (process.argv[2] ?? "https://rentx.us").replace(/\/$/, "");
const raw = (p) => readFileSync(`data/raw/${p}`, "utf8");
const usd = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

function acs(table) {
  const map = new Map();
  for (const line of raw(`acs/acsdt5y2024-${table}.psv`).split(/\r?\n/).slice(1)) {
    const [geo, est] = line.split("|");
    if (geo) map.set(geo, Number(est));
  }
  return map;
}
const rent = acs("b25064");
const home = acs("b25077");
const income = acs("b19013");

// Gazetteer: place GEOID by state + name ("Austin city").
const gaz = raw("census/gaz2024-places.tsv").split(/\r?\n/).slice(1).map((l) => l.split("\t"));
const placeId = (usps, name) => gaz.find((r) => r[0] === usps && (r[2] === `${name} city` || r[2] === `${name} city (balance)` || r[2].startsWith(`${name} city`)))?.[1];
const stateFips = (usps) => gaz.find((r) => r[0] === usps)?.[1].slice(0, 2);

// BEA RPP, all items, 2024, by GeoFIPS (metro CBSA or state).
const rpp = new Map();
for (const file of ["bea/MARPP_MSA_2008_2024.csv", "bea/SARPP_STATE_2008_2024.csv"])
  for (const line of raw(file).split(/\r?\n/).slice(1)) {
    const cells = line.match(/("[^"]*"|[^,]*)(,|$)/g)?.map((c) => c.replace(/,$/, "").replace(/"/g, "").trim()) ?? [];
    if (cells[4] === "1") rpp.set(cells[0], Number(cells[cells.length - 2] || cells[cells.length - 1]));
  }
const rppOf = (fips) => {
  for (const [k, v] of rpp) if (k === fips || k === `${fips}000`) return v;
  return undefined;
};

const csv = (p) => {
  const [head, ...rows] = raw(p).trim().split(/\r?\n/).map((l) => l.split(","));
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
};

const checks = [];
const cities = [
  ["austin-tx", "TX", "Austin", "12420"],
  ["miami-fl", "FL", "Miami", "33100"],
  ["boise-id", "ID", "Boise City", "14260"],
  ["cleveland-oh", "OH", "Cleveland", "17410"],
  ["spokane-wa", "WA", "Spokane", "44060"]
];
for (const [slug, st, name, cbsa] of cities) {
  const id = placeId(st, name);
  const g = `1600000US${id}`;
  checks.push({ page: `/city/${slug}/`, items: [
    ["city median gross rent (B25064)", usd(rent.get(g))],
    ["city median household income (B19013)", usd(income.get(g))],
    ["city median home value (B25077)", usd(home.get(g))],
    ["metro RPP all items 2024 (BEA MARPP)", rppOf(cbsa)?.toFixed(1)]
  ] });
}
for (const [slug, st] of [["texas", "TX"], ["california", "CA"], ["vermont", "VT"]]) {
  const f = stateFips(st);
  const g = `0400000US${f}`;
  checks.push({ page: `/state/${slug}/`, items: [
    ["state median gross rent (B25064)", usd(rent.get(g))],
    ["state median household income (B19013)", usd(income.get(g))],
    ["state RPP all items 2024 (BEA SARPP)", rppOf(f)?.toFixed(1)]
  ] });
}
{
  const dol = csv("dol/ndcp-state-2023.csv");
  const row = (s) => dol.find((r) => r.state === s);
  checks.push({ page: "/insights/childcare-costs-by-state/", items: ["Massachusetts", "Mississippi", "California"].map((s) => [`${s} infant center-based care, 2023 (DOL NDCP)`, usd(row(s).infant_center)]) });
}
{
  const naic = csv("naic/ho4-average-premium-2023.csv");
  const row = (s) => naic.find((r) => r.state === s);
  checks.push({ page: "/insights/renters-insurance-by-state/", items: [["Countrywide", "Mississippi", "Texas"].map((s) => [`${s} average HO-4 premium, 2023 (NAIC)`, usd(row(s).ho4_avg_premium)])].flat() });
}

const lines = ["# Numbers spot-check", "", `Run: ${new Date().toISOString()} against ${BASE}`, "", "| Page | Figure | Raw value | Shown on page |", "|---|---|---|---|"];
let bad = 0;
for (const c of checks) {
  const html = await (await fetch(BASE + c.page)).text();
  const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ");
  for (const [label, value] of c.items) {
    const ok = value != null && !String(value).includes("NaN") && text.includes(value);
    if (!ok) bad++;
    lines.push(`| ${c.page} | ${label} | ${value} | ${ok ? "yes" : "**NO**"} |`);
  }
}
lines.push("", bad ? `${bad} figure(s) not found on the page.` : "All figures match the raw source files.");
writeFileSync("docs/audit/numbers-spot-check.md", lines.join("\n") + "\n");
console.log(lines.join("\n"));
process.exit(bad ? 1 : 0);
