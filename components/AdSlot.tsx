"use client";

import { useEffect, useRef } from "react";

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
 * The ad is requested only when the slot comes within ~400px of the viewport (lazy loading),
 * so ad scripts do not compete with the page's first paint.
 */
export function AdSlot({ slot, className = "" }: AdSlotProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!slot || !el) return;
    // Mirror AdSense's data-ad-status onto the wrapper, so the label shows only for a filled ad and an
    // unfilled slot disappears completely (CSS :has() does the same in modern browsers).
    const ins = el.querySelector("ins");
    const sync = () => {
      const status = ins?.getAttribute("data-ad-status");
      if (status) el.dataset.adStatus = status;
    };
    const watch = new MutationObserver(sync);
    if (ins) watch.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
    const request = () => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // Ad blockers or a missing loader script: leave the space empty.
      }
    };
    if (!("IntersectionObserver" in window)) {
      request();
      return () => watch.disconnect();
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          request();
        }
      },
      { rootMargin: "400px 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      watch.disconnect();
    };
  }, [slot]);

  if (!slot) return null;

  return (
    <aside ref={ref} aria-label="Advertisement" className={`ad-slot ${className}`.trim()}>
      <p className="ad-label mb-1 text-xs text-muted">Advertisement</p>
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
