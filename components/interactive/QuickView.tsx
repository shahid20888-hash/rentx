"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Route } from "next";
import type { PlaceSummary } from "@/lib/placeSummary";
import { Photo } from "../Photo";
import { MorphLink } from "./MorphLink";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function LevelChip({ level, dark }: { level: number; dark?: boolean }) {
  const diff = level - 100;
  const cls =
    Math.abs(diff) < 1
      ? dark
        ? "bg-white/15 text-white"
        : "bg-mist text-ink"
      : diff > 0
        ? "bg-pricier-soft text-pricier-ink"
        : "bg-cheaper-soft text-cheaper-ink";
  return (
    <span className={`chip ${cls}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${Math.abs(diff) < 1 ? "bg-muted" : diff > 0 ? "bg-pricier" : "bg-cheaper"}`} />
      {level.toFixed(1)}
      <span className="sr-only"> price level, US average is 100</span>
    </span>
  );
}

export function levelLabel(level: number) {
  const diff = Math.round(Math.abs(level - 100) * 10) / 10;
  if (diff < 1) return "About average";
  return `${diff.toFixed(1)}% ${level > 100 ? "pricier" : "cheaper"} than average`;
}

function Body({ place, titleId }: { place: PlaceSummary; titleId: string }) {
  return (
    <>
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
        <Photo photo={place.photo} sizes="(min-width: 768px) 380px, 100vw" fill credit="overlay" />
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 id={titleId} className="font-display text-2xl font-semibold leading-tight">
            {place.name}
          </h3>
          <p className="text-sm text-muted">{place.kind === "city" ? `${place.sub} · city and metro area` : "State"}</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-mist px-2 py-2.5">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">Prices</dt>
          <dd className="mt-1">
            <LevelChip level={place.priceLevel} />
          </dd>
        </div>
        <div className="rounded-xl bg-mist px-2 py-2.5">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">Median rent</dt>
          <dd className="mt-1 font-semibold tabular-nums">{usd.format(place.medianRent)}</dd>
        </div>
        <div className="rounded-xl bg-mist px-2 py-2.5">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">Income</dt>
          <dd className="mt-1 font-semibold tabular-nums">{usd.format(place.medianIncome)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{place.summary}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <MorphLink
          href={place.href}
          className="press inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-brand px-5 text-[15px] font-semibold text-white no-underline hover:bg-brand-dark hover:text-white"
        >
          {place.kind === "city" ? "Open city guide" : "Open state guide"}
        </MorphLink>
        <a
          href={place.compareHref as Route}
          className="press inline-flex min-h-11 items-center justify-center rounded-full border border-line px-5 text-[15px] font-semibold text-ink no-underline hover:border-brand hover:text-brand"
        >
          Compare
        </a>
      </div>
    </>
  );
}

function useDialogBehaviour(open: boolean, onClose: () => void, panel: React.RefObject<HTMLDivElement | null>, returnFocus: HTMLElement | null) {
  useEffect(() => {
    if (!open) return;
    const el = panel.current;
    const focusables = () => Array.from(el?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus({ preventScroll: true });
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      returnFocus?.focus({ preventScroll: true });
    };
  }, [open, onClose, panel, returnFocus]);
}

type QuickViewProps = {
  place: PlaceSummary;
  open: boolean;
  mode: "popover" | "sheet";
  onClose: () => void;
  returnFocus: HTMLElement | null;
  /** Keeps a hover-opened popover open while the pointer is over it. */
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
};

/** Quick-view "bubble": a popover anchored to the card on desktop, a bottom sheet on touch screens. */
export function QuickView({ place, open, mode, onClose, returnFocus, onPointerEnter, onPointerLeave }: QuickViewProps) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = `qv-${place.kind}-${place.slug}`;
  useDialogBehaviour(open, onClose, panel, returnFocus);

  // Swipe down to close the sheet.
  const startY = useRef<number | null>(null);

  if (!open) return null;

  if (mode === "popover") {
    return (
      <div
        ref={panel}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        className="absolute left-1/2 top-full z-40 mt-3 w-[min(92vw,380px)] -translate-x-1/2"
      >
        <div className="animate-bubble-in origin-top rounded-[24px] border border-line bg-white p-4 shadow-lift">
          <Body place={place} titleId={titleId} />
        </div>
      </div>
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-[60]" role="presentation">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="animate-fade-in absolute inset-0 h-full w-full cursor-default bg-ink/50" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-sheet-up absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-[28px] bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-sheet"
        onTouchStart={(e) => (startY.current = e.touches[0].clientY)}
        onTouchEnd={(e) => {
          if (startY.current !== null && e.changedTouches[0].clientY - startY.current > 70) onClose();
          startY.current = null;
        }}
      >
        <div className="mx-auto mb-3 flex justify-center">
          <span aria-hidden="true" className="h-1.5 w-12 rounded-full bg-line" />
        </div>
        <Body place={place} titleId={titleId} />
        <button type="button" onClick={onClose} className="mt-3 min-h-11 w-full rounded-full text-[15px] font-semibold text-muted hover:text-ink">
          Close
        </button>
      </div>
    </div>,
    document.body
  );
}
