"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PlaceSummary } from "@/lib/placeSummary";
import { Photo } from "../Photo";
import { MorphLink } from "./MorphLink";
import { LevelChip, QuickView, levelLabel } from "./QuickView";

type PlaceCardProps = {
  place: PlaceSummary;
  /** "tall" = 4:5 photo with text over it; "standard" = 4:3 photo with text below. */
  variant?: "tall" | "standard";
  sizes?: string;
  priority?: boolean;
  /** Tighter text block for two-column grids on phones. */
  compact?: boolean;
};

const isTouch = () => typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;

/**
 * Photo card for a city or state. Desktop: lifts on hover; resting 300ms (or the ⓘ button) opens the
 * QuickView bubble. Touch: a tap opens the bottom sheet, whose main button opens the page.
 * Without JavaScript the card is a normal link.
 */
export function PlaceCard({ place, variant = "standard", sizes, priority, compact }: PlaceCardProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"popover" | "sheet">("popover");
  const hoverTimer = useRef<number | null>(null);
  const leaveTimer = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => setOpen(false), []);
  const clearTimers = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    if (leaveTimer.current) window.clearTimeout(leaveTimer.current);
  };
  useEffect(() => clearTimers, []);

  // Close the popover when clicking elsewhere.
  useEffect(() => {
    if (!open || mode !== "popover") return;
    const onDown = (e: PointerEvent) => {
      if (!cardRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, mode]);

  function openWith(m: "popover" | "sheet", trigger: HTMLElement | null) {
    triggerRef.current = trigger;
    setMode(m);
    setOpen(true);
  }

  const tall = variant === "tall";
  const diffLabel = levelLabel(place.priceLevel);

  return (
    <div
      ref={cardRef}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        clearTimers();
        hoverTimer.current = window.setTimeout(() => openWith("popover", null), 300);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        clearTimers();
        leaveTimer.current = window.setTimeout(() => setOpen(false), 180);
      }}
    >
      <div className={`photo-card group h-full border border-line ${tall ? "" : ""}`}>
        <div className={`relative ${tall ? "aspect-[4/5]" : "aspect-[4/3]"} overflow-hidden`}>
          <Photo photo={place.photo} sizes={sizes ?? (tall ? "(min-width: 1024px) 300px, 70vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw")} fill priority={priority} credit="none" alt="" />
          {tall && <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />}
          {tall && (
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <LevelChip level={place.priceLevel} />
              <h3 className="mt-2 font-display text-2xl font-semibold leading-tight text-white">{place.name}</h3>
              <p className="text-sm text-white/85">
                {place.sub} · {diffLabel}
              </p>
            </div>
          )}
        </div>
        {!tall && compact && (
          <div className="p-3 sm:p-4">
            <h3 className="font-display text-base font-semibold leading-tight text-ink sm:text-xl">{place.name}</h3>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">{place.kind === "city" ? place.sub : "State"}</p>
            <div className="mt-2">
              <LevelChip level={place.priceLevel} />
            </div>
          </div>
        )}
        {!tall && !compact && (
          <div className="flex items-start justify-between gap-3 p-4">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-semibold leading-tight text-ink">{place.name}</h3>
              <p className="text-sm text-muted">
                {place.kind === "city" ? place.sub : "State"} · {diffLabel}
              </p>
            </div>
            <LevelChip level={place.priceLevel} />
          </div>
        )}
        {/* The whole card is a link; on touch screens the first tap opens the bottom sheet instead. */}
        <MorphLink
          href={place.href}
          className="absolute inset-0 z-[1] rounded-card"
          aria-label={`${place.name}: ${diffLabel}`}
          onClick={(e) => {
            if (isTouch()) {
              e.preventDefault();
              openWith("sheet", e.currentTarget);
            }
          }}
        >
          <span className="sr-only">{place.name}</span>
        </MorphLink>
        <button
          type="button"
          aria-label={`Quick view: ${place.name}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={(e) => openWith(isTouch() ? "sheet" : "popover", e.currentTarget)}
          className="absolute right-2 top-2 z-[2] flex h-11 w-11 items-center justify-center rounded-full"
        >
          <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[14px] font-bold text-ink shadow-sm backdrop-blur">
            i
          </span>
        </button>
      </div>
      <QuickView
        place={place}
        open={open}
        mode={mode}
        onClose={close}
        returnFocus={triggerRef.current}
        onPointerEnter={clearTimers}
        onPointerLeave={() => {
          clearTimers();
          leaveTimer.current = window.setTimeout(() => setOpen(false), 180);
        }}
      />
    </div>
  );
}
