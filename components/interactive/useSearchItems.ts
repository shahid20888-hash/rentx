"use client";

import { useCallback, useState } from "react";
import type { SearchItem } from "./HeroSearch";

let cache: SearchItem[] | null = null;
let pending: Promise<SearchItem[]> | null = null;

/** Loads /search-index.json once, on first focus of a search box. */
export function useSearchItems(initial?: SearchItem[]) {
  const [items, setItems] = useState<SearchItem[]>(initial ?? cache ?? []);
  const load = useCallback(() => {
    if (cache) {
      setItems(cache);
      return;
    }
    pending ??= fetch("/search-index.json")
      .then((r) => r.json() as Promise<SearchItem[]>)
      .then((d) => (cache = d));
    pending.then(setItems).catch(() => {
      pending = null;
    });
  }, []);
  return { items, load };
}
