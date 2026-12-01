"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PlaceSummary } from "@/lib/placeSummary";
import { MorphLink } from "./MorphLink";
import { LevelChip } from "./QuickView";
import { Photo } from "../Photo";
import { mapFill } from "@/lib/mapFill";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** Event delegation over the server-rendered SVG: hover (mouse), tap or focus a state to open its bubble. */
export function USMapInteractive({ places, children }: { places: Record<string, PlaceSummary>; children: ReactNode }) {
  const [code, setCode] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const sel = code ? places[code] : null;

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    root.querySelectorAll<SVGPathElement>("path[data-code]").forEach((p) => {
      const on = p.dataset.code === code;
      p.setAttribute("stroke", on ? "#0B1220" : "#FFFFFF");
      p.setAttribute("stroke-width", on ? "2" : "1");
    });
  }, [code]);

  const codeOf = (t: EventTarget | null) => (t instanceof Element ? (t.closest("[data-code]") as SVGElement | null)?.dataset.code ?? null : null);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div>
        <div
          ref={wrap}
          onPointerOver={(e) => e.pointerType === "mouse" && codeOf(e.target) && setCode(codeOf(e.target))}
          onClick={(e) => codeOf(e.target) && setCode(codeOf(e.target))}
          onFocus={(e) => codeOf(e.target) && setCode(codeOf(e.target))}
          onKeyDown={(e) => {
            const c = codeOf(e.target);
            if (e.key === "Enter" && c) window.location.href = places[c].href;
          }}
        >
          {children}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted" aria-hidden="true">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-6 rounded" style={{ background: mapFill(88) }} /> Cheaper than average
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-6 rounded" style={{ background: mapFill(100) }} /> Near 100
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-6 rounded" style={{ background: mapFill(110) }} /> Pricier than average
          </span>
        </div>
      </div>

      <div className="min-h-[200px]" aria-live="polite">
        {sel ? (
          <div key={sel.slug} className="animate-bubble-in overflow-hidden rounded-[24px] border border-line bg-white shadow-lift">
            <div className="relative aspect-[16/9]">
              <Photo photo={sel.photo} sizes="340px" fill credit="overlay" />
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl font-semibold">{sel.name}</h3>
                <LevelChip level={sel.priceLevel} />
              </div>
              <p className="mt-1 text-[15px] text-ink/80">Median rent {usd.format(sel.medianRent)} a month.</p>
              <MorphLink
                href={sel.href}
                className="press mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-brand px-5 text-[15px] font-semibold text-white no-underline hover:bg-brand-dark hover:text-white"
              >
                Open state
              </MorphLink>
            </div>
          </div>
        ) : (
          <div className="rounded-[24px] border border-dashed border-line p-6 text-[15px] text-muted">Hover or tap a state to see its price level, median rent and photo.</div>
        )}
      </div>

      <details className="lg:col-span-2">
        <summary className="min-h-11 cursor-pointer py-2 text-[15px] font-semibold text-brand">List all states and price levels</summary>
        <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
          {Object.values(places)
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((p) => (
              <li key={p.slug} className="flex items-center justify-between gap-2 border-b border-line py-1.5 text-[15px]">
                <a href={p.href} className="text-ink no-underline hover:text-brand">
                  {p.name}
                </a>
                <span className="tabular-nums text-muted">{p.priceLevel.toFixed(1)}</span>
              </li>
            ))}
        </ul>
      </details>
    </div>
  );
}
