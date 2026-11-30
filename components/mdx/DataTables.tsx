import Link from "next/link";
import type { Route } from "next";
import type { City, State } from "@/lib/data";
import { CITIES, LATEST_RPP_YEAR, STATES, getCityBySlug } from "@/lib/data";
import { priceAdjustedIncome, priceToRent, rentShareOfIncome, rppChange, usd } from "@/lib/metrics";
import { CompareBars } from "@/components/PriceCharts";
import { SourceNote } from "@/components/SourceNote";
import type { SourceKey } from "@/lib/sources";

/**
 * Tables and charts for articles. They read RentX's generated data directly, so an article's
 * tables always match the city and state pages and update when the data is rebuilt.
 */

type Col =
  | "all"
  | "housing"
  | "goods"
  | "utilities"
  | "other"
  | "rent"
  | "homeValue"
  | "income"
  | "adjIncome"
  | "rentShare"
  | "ptr"
  | "change19"
  | "valueToIncome"
  | "population";

const COL_LABEL: Record<Col, string> = {
  all: "Overall prices",
  housing: "Rent level",
  goods: "Goods",
  utilities: "Utilities",
  other: "Other services",
  rent: "Median rent",
  homeValue: "Median home value",
  income: "Median income",
  adjIncome: "Income, price-adjusted",
  rentShare: "Rent / income",
  ptr: "Price-to-rent",
  change19: `Change since 2019`,
  valueToIncome: "Home value / income",
  population: "Metro population"
};

const COL_SOURCE: Record<Col, SourceKey> = {
  all: "bea",
  housing: "bea",
  goods: "bea",
  utilities: "bea",
  other: "bea",
  change19: "bea",
  valueToIncome: "acs",
  rent: "acs",
  homeValue: "acs",
  income: "acs",
  adjIncome: "acs",
  rentShare: "acs",
  ptr: "acs",
  population: "popest"
};

type Row = { key: string; label: string; href: string; rpp: State["rpp"]; history: State["rppHistory"]; acs: State["acs"]; population?: number };

function stateRow(s: State): Row {
  return { key: s.code, label: s.name, href: `/state/${s.slug}`, rpp: s.rpp, history: s.rppHistory, acs: s.acs };
}

/** Metro-level figures for a city's metro, labelled with the city name. */
function metroRow(c: City, useCityAcs = false): Row {
  return {
    key: c.slug,
    label: `${c.cityName}, ${c.stateCode}`,
    href: `/city/${c.slug}`,
    rpp: c.metro.rpp,
    history: c.metro.rppHistory,
    acs: useCityAcs && c.cityAcs ? c.cityAcs : c.metro.acs,
    population: c.metro.population
  };
}

function value(r: Row, col: Col): number {
  switch (col) {
    case "all":
      return r.rpp.all;
    case "housing":
      return r.rpp.housing;
    case "goods":
      return r.rpp.goods;
    case "utilities":
      return r.rpp.utilities;
    case "other":
      return r.rpp.otherServices;
    case "rent":
      return r.acs.medianRent;
    case "homeValue":
      return r.acs.medianHomeValue ?? 0;
    case "income":
      return r.acs.medianIncome;
    case "adjIncome":
      return priceAdjustedIncome(r.acs, r.rpp);
    case "rentShare":
      return rentShareOfIncome(r.acs);
    case "ptr":
      return priceToRent(r.acs) ?? 0;
    case "change19":
      return rppChange(r.history, 2019, LATEST_RPP_YEAR) ?? 0;
    case "valueToIncome":
      return (r.acs.medianHomeValue ?? 0) / r.acs.medianIncome;
    case "population":
      return r.population ?? 0;
  }
}

function fmt(v: number, col: Col): string {
  switch (col) {
    case "rent":
    case "homeValue":
    case "income":
    case "adjIncome":
      return usd.format(v);
    case "rentShare":
      return `${Math.round(v * 100)}%`;
    case "ptr":
      return v.toFixed(1);
    case "valueToIncome":
      return `${v.toFixed(1)}×`;
    case "change19":
      return `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}`;
    case "population":
      return new Intl.NumberFormat("en-US").format(v);
    default:
      return v.toFixed(1);
  }
}

type TableProps = {
  caption: string;
  columns: Col[];
  sortBy?: Col;
  order?: "asc" | "desc";
  limit?: number;
  /** Restrict to these state codes or city slugs, in this order unless sortBy is set. */
  only?: string[];
  rank?: boolean;
  note?: string;
  /** Metro tables: use the city's own ACS figures instead of the metro's. */
  cityFigures?: boolean;
};

function DataTable({ rows, caption, columns, sortBy, order = "asc", limit, rank, note, firstHeader }: TableProps & { rows: Row[]; firstHeader: string }) {
  let list = rows;
  if (sortBy) list = [...list].sort((a, b) => (order === "asc" ? value(a, sortBy) - value(b, sortBy) : value(b, sortBy) - value(a, sortBy)));
  if (limit) list = list.slice(0, limit);
  const sources = Array.from(new Set(columns.map((c) => COL_SOURCE[c])));
  return (
    <figure className="not-prose my-8">
      <figcaption className="mb-3 font-display text-base font-bold text-ink">{caption}</figcaption>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[480px] text-left text-[15px]">
          <thead className="border-b border-line bg-paper text-sm text-muted">
            <tr>
              {rank && <th scope="col" className="w-12 px-3 py-2.5 font-semibold">#</th>}
              <th scope="col" className="px-3 py-2.5 font-semibold">{firstHeader}</th>
              {columns.map((c) => (
                <th key={c} scope="col" className="px-3 py-2.5 text-right font-semibold">
                  {COL_LABEL[c]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((r, i) => (
              <tr key={r.key}>
                {rank && <td className="px-3 py-2.5 text-muted">{i + 1}</td>}
                <th scope="row" className="px-3 py-2.5 font-semibold">
                  <Link href={r.href as Route} className="text-ink no-underline hover:text-sign">
                    {r.label}
                  </Link>
                </th>
                {columns.map((c) => (
                  <td key={c} className="px-3 py-2.5 text-right tabular-nums">
                    {fmt(value(r, c), c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SourceNote sources={sources} className="mt-2" note={note} />
    </figure>
  );
}

export function StateTable(props: TableProps) {
  const rows = props.only
    ? props.only.map((code) => STATES.find((s) => s.code === code)).filter((s): s is State => Boolean(s)).map(stateRow)
    : STATES.map(stateRow);
  return <DataTable {...props} rows={rows} firstHeader="State" />;
}

export function MetroTable(props: TableProps) {
  const rows = props.only
    ? props.only.map((slug) => getCityBySlug(slug)).filter((c): c is City => Boolean(c)).map((c) => metroRow(c, props.cityFigures))
    : CITIES.filter((c) => c.slug !== "cambridge-ma").map((c) => metroRow(c, props.cityFigures));
  return <DataTable {...props} rows={rows} firstHeader={props.cityFigures ? "City" : "Metro (main city)"} />;
}

type BarsProps = {
  title: string;
  metric: "all" | "housing" | "goods" | "utilities" | "other";
  order?: "asc" | "desc";
  limit?: number;
  only?: string[];
};

const RPP_KEY = { all: "all", housing: "housing", goods: "goods", utilities: "utilities", other: "otherServices" } as const;

function bars(rows: Row[], { title, metric, order = "desc", limit }: BarsProps) {
  const k = RPP_KEY[metric];
  let list = [...rows].sort((a, b) => (order === "asc" ? a.rpp[k] - b.rpp[k] : b.rpp[k] - a.rpp[k]));
  if (limit) list = list.slice(0, limit);
  return (
    <figure className="not-prose my-8 rounded-xl border border-line bg-white p-5">
      <CompareBars
        title={title}
        groups={[
          {
            heading: `${title} (${LATEST_RPP_YEAR}, US = 100)`,
            bars: list.map((r) => ({ label: r.label, value: r.rpp[k], tone: r.rpp[k] >= 100 ? "amber" : "sign" }))
          }
        ]}
      />
      <SourceNote sources={["bea"]} className="mt-2" />
    </figure>
  );
}

export function StateBars(props: BarsProps) {
  const rows = props.only ? STATES.filter((s) => props.only!.includes(s.code)).map(stateRow) : STATES.map(stateRow);
  return bars(rows, props);
}

export function MetroBars(props: BarsProps) {
  const rows = props.only
    ? props.only.map((s) => getCityBySlug(s)).filter((c): c is City => Boolean(c)).map((c) => metroRow(c))
    : CITIES.filter((c) => c.slug !== "cambridge-ma").map((c) => metroRow(c));
  return bars(rows, props);
}
