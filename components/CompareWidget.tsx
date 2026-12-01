"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { Button } from "./ui/Button";

type CompareWidgetProps = {
  cities: { slug: string; cityName: string; stateCode: string }[];
};

export function CompareWidget({ cities }: CompareWidgetProps) {
  const router = useRouter();
  const [fromSlug, setFromSlug] = useState<string>("");
  const [toSlug, setToSlug] = useState<string>("");
  const [error, setError] = useState<string>("");

  // Prefill from ?from= (the "Compare" button in a city's quick view links here).
  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("from");
    if (from && cities.some((c) => c.slug === from)) setFromSlug(from);
  }, [cities]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!fromSlug || !toSlug) {
      setError("Choose a city in both fields.");
      return;
    }
    if (fromSlug === toSlug) {
      setError("Pick two different cities to compare.");
      return;
    }
    setError("");
    // Static site: the /compare/ page shows any pair in the browser and links to a full page when one exists.
    router.push(`/compare/?from=${fromSlug}&to=${toSlug}#quick-compare` as Route);
  };

  const options = cities.map((city) => (
    <option key={city.slug} value={city.slug}>
      {city.cityName}, {city.stateCode}
    </option>
  ));

  return (
    <section aria-labelledby="compare-heading" className="sign-panel px-6 py-8 sm:px-10 sm:py-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:items-end">
        <div className="space-y-2">
          <h2 id="compare-heading" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Compare two cities
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-white/80">
            See price levels, rents and incomes side by side before you pack a single box.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="from-city" className="block text-sm font-semibold text-white">
              Moving from
            </label>
            <select id="from-city" value={fromSlug} onChange={(event) => setFromSlug(event.target.value)} className="field">
              <option value="">Select a city</option>
              {options}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="to-city" className="block text-sm font-semibold text-white">
              Moving to
            </label>
            <select id="to-city" value={toSlug} onChange={(event) => setToSlug(event.target.value)} className="field">
              <option value="">Select a city</option>
              {options}
            </select>
          </div>
          <Button type="submit" className="bg-amber text-ink hover:bg-white hover:text-ink">
            Compare
          </Button>
          {error && (
            <p role="alert" className="text-sm font-semibold text-amber sm:col-span-3">
              {error}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
