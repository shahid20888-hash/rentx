"use client";

import { useState } from "react";
import type { PlaceSummary } from "@/lib/placeSummary";
import { Photo } from "../Photo";
import { MorphLink } from "./MorphLink";
import { LevelChip } from "./QuickView";

/** Segmented toggle between the 8 least and 8 most expensive large metros, as a photo list. */
export function RankToggle({ cheapest, priciest }: { cheapest: PlaceSummary[]; priciest: PlaceSummary[] }) {
  const [tab, setTab] = useState<"cheap" | "pricey">("cheap");
  const list = tab === "cheap" ? cheapest : priciest;
  return (
    <div>
      <div role="tablist" aria-label="Ranking" className="inline-flex rounded-full bg-mist p-1">
        {(
          [
            ["cheap", "Least expensive"],
            ["pricey", "Most expensive"]
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`min-h-11 rounded-full px-5 text-[15px] font-semibold transition ${tab === key ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab === "cheap" ? "Least expensive" : "Most expensive"}>
      <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {list.map((p, i) => (
          <li key={p.slug}>
            <MorphLink href={p.href} className="photo-card flex items-center gap-2.5 border border-line p-2.5 sm:gap-4 sm:pr-4">
              <span className="w-5 shrink-0 sm:w-7 text-center font-display text-xl font-semibold text-muted">{i + 1}</span>
              <span className="relative h-16 w-16 shrink-0 sm:w-24 overflow-hidden rounded-xl">
                <Photo photo={p.photo} sizes="96px" fill credit="none" alt="" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink sm:truncate">
                  {p.name}, {p.sub}
                </span>
                <span className="text-sm text-muted">Median rent ${p.medianRent.toLocaleString("en-US")}</span>
              </span>
              <LevelChip level={p.priceLevel} />
            </MorphLink>
          </li>
        ))}
      </ol>
      </div>
    </div>
  );
}
