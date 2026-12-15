"use client";

import { useState } from "react";
import type { Photo as PhotoData } from "@/lib/photos";
import { Photo } from "../Photo";
import { MorphLink } from "./MorphLink";
import { feedAdsBefore, type FeedBreakpoint } from "../FeedAds";

/** Grid columns: 1, then 2 from sm, then 3 from lg. */
const FEED: FeedBreakpoint[] = [
  { cols: 1, show: "sm:hidden" },
  { cols: 2, show: "hidden sm:block lg:hidden" },
  { cols: 3, show: "hidden lg:block" }
];

export type MagazineItem = { href: string; title: string; description: string; chip: string; minutes: number; date: string; updated?: string; photo: PhotoData | null };

/** Featured story + photo-card grid with category filter chips. */
export function Magazine({ items, categories }: { items: MagazineItem[]; categories: string[] }) {
  const [cat, setCat] = useState("All");
  const list = cat === "All" ? items : items.filter((i) => i.chip === cat);
  const [lead, ...rest] = list;

  return (
    <div>
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`press min-h-11 rounded-full px-4 text-[15px] font-semibold transition ${cat === c ? "bg-ink text-white" : "bg-mist text-ink hover:bg-brand-soft"}`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {lead && (
        <MorphLink href={lead.href} className="photo-card group mt-8 grid overflow-hidden border border-line lg:grid-cols-[1.3fr_1fr]">
          <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[380px]">
            <Photo photo={lead.photo} sizes="(min-width: 1024px) 700px, 100vw" fill credit="none" alt="" priority />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <span className="chip w-fit bg-brand-soft text-brand-dark">{lead.chip}</span>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">{lead.title}</h2>
            <p className="mt-3 text-[17px] leading-relaxed text-ink/75">{lead.description}</p>
            <p className="mt-4 text-sm text-muted"><Dates item={lead} /> · {lead.minutes} min read</p>
          </div>
        </MorphLink>
      )}

      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => [
          ...feedAdsBefore(n, rest.length, FEED),
          <li key={i.href}>
            <MorphLink href={i.href} className="photo-card group flex h-full flex-col border border-line">
              <div className="relative aspect-[16/10]">
                <Photo photo={i.photo} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" fill credit="none" alt="" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand">{i.chip}</span>
                <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug text-ink">{i.title}</h3>
                <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-ink/70">{i.description}</p>
                <p className="mt-auto pt-3 text-sm text-muted"><Dates item={i} /> · {i.minutes} min read</p>
              </div>
            </MorphLink>
          </li>
        ])}
      </ul>
    </div>
  );
}

const fmt = (d: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(d));

/** Published date, plus the update date when the article was revised later. */
function Dates({ item }: { item: MagazineItem }) {
  return (
    <>
      <time dateTime={item.date}>{fmt(item.date)}</time>
      {item.updated && item.updated !== item.date && (
        <>
          {" · Updated "}
          <time dateTime={item.updated}>{fmt(item.updated)}</time>
        </>
      )}
    </>
  );
}
