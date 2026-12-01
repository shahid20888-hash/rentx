"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchItems } from "./useSearchItems";
import { useRouter } from "next/navigation";
import type { Route } from "next";

export type SearchItem = { kind: "city" | "state"; label: string; href: string; level: number; thumb: string | null };

function norm(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Large rounded search box with live suggestions (photo thumbnail, name, price level).
 * Keyboard: arrows move, Enter opens, Esc clears. Implements the ARIA combobox pattern.
 */
export function HeroSearch({ quick, autoFocus, onNavigate, dark = true }: { quick?: { label: string; href: string }[]; autoFocus?: boolean; onNavigate?: () => void; dark?: boolean }) {
  const { items, load } = useSearchItems();
  useEffect(() => {
    if (autoFocus) load();
  }, [autoFocus, load]);
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const term = norm(q);
    if (!term) return [];
    const starts = items.filter((i) => norm(i.label).startsWith(term));
    const contains = items.filter((i) => !starts.includes(i) && norm(i.label).includes(term));
    return [...starts, ...contains].slice(0, 7);
  }, [q, items]);

  function go(item: SearchItem) {
    onNavigate?.();
    router.push(item.href as Route);
  }

  const open = focused && results.length > 0;

  return (
    <div className="relative">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results[active]) go(results[active]);
        }}
      >
        <label htmlFor="hero-search" className="sr-only">
          Search a US city or state
        </label>
        <div className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-lift ring-1 ring-black/5">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="shrink-0 text-muted">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            id="hero-search"
            type="search"
            role="combobox"
            aria-expanded={open}
            aria-controls="hero-search-list"
            aria-autocomplete="list"
            aria-activedescendant={open ? `hs-opt-${active}` : undefined}
            autoComplete="off"
            autoFocus={autoFocus}
            placeholder="Search a city or state, e.g. Austin"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onFocus={() => {
              setFocused(true);
              load();
            }}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Escape") {
                setQ("");
              }
            }}
            className="min-h-12 w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted"
          />
          <button type="submit" className="press min-h-11 shrink-0 rounded-full bg-brand px-5 text-[15px] font-semibold text-white hover:bg-brand-dark">
            Search
          </button>
        </div>
      </form>

      {open && (
        <ul id="hero-search-list" role="listbox" className="animate-bubble-in absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-3xl border border-line bg-white p-1.5 text-left shadow-lift">
          {results.map((r, i) => (
            <li
              key={r.href}
              id={`hs-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                go(r);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl px-2 py-1.5 ${i === active ? "bg-mist" : ""}`}
            >
              <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-xl bg-mist">
                {r.thumb && (
                  // eslint-disable-next-line @next/next/no-img-element -- small pre-sized thumbnail
                  <img src={r.thumb} alt="" width={56} height={44} loading="lazy" className="h-full w-full object-cover" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-ink">{r.label}</span>
                <span className="text-xs text-muted">{r.kind === "city" ? "City" : "State"}</span>
              </span>
              <span className={`chip ${r.level >= 101 ? "bg-pricier-soft text-pricier-ink" : r.level <= 99 ? "bg-cheaper-soft text-cheaper-ink" : "bg-mist text-ink"}`}>{r.level.toFixed(1)}</span>
            </li>
          ))}
        </ul>
      )}

      {quick && quick.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className={`text-sm ${dark ? "text-white/80" : "text-muted"}`}>Popular:</span>
          {quick.map((c) => (
            <a
              key={c.href}
              href={c.href}
              className={`press inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold no-underline backdrop-blur ${
                dark ? "bg-white/15 text-white ring-1 ring-white/25 hover:bg-white/25 hover:text-white" : "bg-mist text-ink hover:bg-brand-soft"
              }`}
            >
              {c.label.split(",")[0]}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
