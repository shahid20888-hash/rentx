"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { HeroSearch } from "./HeroSearch";

const QUICK = [
  { label: "Austin, TX", href: "/city/austin-tx/" },
  { label: "Miami, FL", href: "/city/miami-fl/" },
  { label: "Denver, CO", href: "/city/denver-co/" },
  { label: "Seattle, WA", href: "/city/seattle-wa/" },
  { label: "Nashville, TN", href: "/city/nashville-tn/" }
];

/** Full-screen search with photo suggestions, opened from the header. Esc or the close button closes it. */
export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Search" className="animate-fade-in fixed inset-0 z-[70] bg-ink/60 backdrop-blur-sm">
      <div className="animate-bubble-in mx-auto mt-[12vh] w-[min(92vw,640px)] rounded-[28px] bg-white p-5 shadow-lift sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-2xl font-semibold">Where are you headed?</p>
          <button type="button" onClick={onClose} aria-label="Close search" className="press flex h-11 w-11 items-center justify-center rounded-full hover:bg-mist">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <HeroSearch autoFocus onNavigate={onClose} dark={false} quick={QUICK} />
      </div>
      <button type="button" aria-hidden="true" tabIndex={-1} onClick={onClose} className="absolute inset-0 -z-10 h-full w-full cursor-default" />
    </div>,
    document.body
  );
}
