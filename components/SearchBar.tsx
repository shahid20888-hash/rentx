"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import searchIndex from "@/lib/generated/search-index.json";

type Entry = { kind: "city" | "state"; label: string; slug: string; code?: string };
const ENTRIES = searchIndex as Entry[];
const CITY_ENTRIES = ENTRIES.filter((e) => e.kind === "city");
const STATE_ENTRIES = ENTRIES.filter((e) => e.kind === "state");

type SearchBarProps = {
  variant?: "inline" | "overlay" | "dark";
};

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function SearchBar({ variant = "inline" }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const suggestions = useMemo(() => ENTRIES.map((e) => e.label), []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const term = normalize(query);
    if (!term) return;

    const matchedCity = CITY_ENTRIES.find((city) => {
      const full = normalize(city.label);
      return full === term || normalize(city.label.split(",")[0]) === term || city.slug === term.replace(",", "");
    });
    if (matchedCity) {
      router.push(`/city/${matchedCity.slug}`);
      return;
    }

    const matchedState = STATE_ENTRIES.find(
      (state) => normalize(state.label) === term || normalize(state.code ?? "") === term
    );
    if (matchedState) {
      router.push(`/state/${matchedState.slug}`);
      return;
    }

    router.push("/cities");
  };

  const shell =
    variant === "dark"
      ? "border-transparent bg-white shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)]"
      : "border-line bg-white shadow-sm";

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex w-full items-center gap-2 rounded-xl border p-1.5 pl-4 transition focus-within:ring-2 focus-within:ring-amber ${shell}`}
      aria-label="Search by city or state"
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0 text-muted">
        <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2" />
        <path d="m14 14 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <label className="sr-only" htmlFor="location-search">
        City or state
      </label>
      <input
        id="location-search"
        type="search"
        list="location-suggestions"
        autoComplete="off"
        placeholder="Try Austin, TX or Florida"
        className="h-11 w-full bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <datalist id="location-suggestions">
        {suggestions.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>
      <button
        type="submit"
        className="inline-flex h-11 shrink-0 items-center rounded-lg bg-ink px-5 text-[15px] font-semibold text-white transition hover:bg-sign"
      >
        Search
      </button>
    </form>
  );
}
