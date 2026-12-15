"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { PlaceSummary } from "@/lib/placeSummary";
import { PlaceCard } from "./PlaceCard";
import { feedAdsBefore, type FeedBreakpoint } from "../FeedAds";

/** Grid columns: 2, then 3 from lg, then 4 from xl. */
const FEED: FeedBreakpoint[] = [
  { cols: 2, show: "lg:hidden" },
  { cols: 3, show: "hidden lg:block xl:hidden" },
  { cols: 4, show: "hidden xl:block" }
];

export type ExplorerItem = PlaceSummary & { region: string | null; population?: number };

type Sort = "popular" | "az" | "cheapest" | "priciest";

/**
 * Photo grid with live search, sort and region filter. An optional table view (?view=table)
 * shows the full ranking passed in as `table`.
 */
export function PlaceExplorer({ items, noun, table }: { items: ExplorerItem[]; noun: string; table?: ReactNode }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("popular");
  const [region, setRegion] = useState<string>("All");
  const [view, setView] = useState<"grid" | "table">("grid");

  // Read ?view= and ?q= after hydration (not useSearchParams), so the full list is in the static HTML.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("view") === "table" && table) setView("table");
    const fromUrl = params.get("q");
    if (fromUrl) setQ(fromUrl);
  }, [table]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = items.filter((i) => (region === "All" || i.region === region) && (!term || `${i.name} ${i.sub}`.toLowerCase().includes(term)));
    if (sort === "az") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "cheapest") list = [...list].sort((a, b) => a.priceLevel - b.priceLevel);
    if (sort === "priciest") list = [...list].sort((a, b) => b.priceLevel - a.priceLevel);
    return list;
  }, [items, q, sort, region]);

  const chip = (active: boolean) =>
    `press min-h-11 rounded-full px-4 text-[15px] font-semibold transition ${active ? "bg-ink text-white" : "bg-mist text-ink hover:bg-brand-soft"}`;

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by region">
          {["All", "Northeast", "Midwest", "South", "West"].map((r) => (
            <button key={r} type="button" aria-pressed={region === r} onClick={() => setRegion(r)} className={chip(region === r)}>
              {r}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <span className="sr-only">Search {noun}</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${noun}`} className="field" />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-muted">
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field w-auto">
              <option value="popular">{noun === "cities" ? "Largest first" : "Default"}</option>
              <option value="az">A–Z</option>
              <option value="cheapest">Cheapest</option>
              <option value="priciest">Priciest</option>
            </select>
          </label>
          {table && (
            <div className="inline-flex rounded-full bg-mist p-1" role="group" aria-label="View">
              {(["grid", "table"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`min-h-9 rounded-full px-4 text-sm font-semibold ${view === v ? "bg-white shadow-sm" : "text-muted"}`}>
                  {v === "grid" ? "Photos" : "Table view"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {view === "grid" ? `${shown.length} ${noun}` : "Full ranking by overall price level"}
      </p>

      {view === "table" && table ? (
        <div className="mt-4">{table}</div>
      ) : (
        <>
        <h2 className="sr-only">{`All ${noun}`}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((p, i) => [
            ...feedAdsBefore(i, shown.length, FEED),
            <li key={p.slug}>
              <PlaceCard place={p} compact priority={i < 4} sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, 50vw" />
            </li>
          ])}
        </ul>
        </>
      )}
    </div>
  );
}
