"use client";

import { useEffect } from "react";

const AD_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "ca-pub-3635656048122177";

type AdSlotProps = {
  /** Real ad-unit ID from AdSense (Ads > By ad unit). When empty, nothing renders. */
  slot?: string;
  className?: string;
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Renders a single responsive AdSense unit.
 * No slot ID means no ad and no empty box, so the page never shows placeholder space.
 */
export function AdSlot({ slot, className = "" }: AdSlotProps) {
  useEffect(() => {
    if (!slot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blockers or a missing loader script: leave the space empty.
    }
  }, [slot]);

  if (!slot) return null;

  return (
    <aside aria-label="Advertisement" className={`py-2 ${className}`.trim()}>
      <p className="mb-1 text-xs text-muted">Advertisement</p>
      <ins
        className="adsbygoogle block w-full"
        style={{ display: "block" }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
