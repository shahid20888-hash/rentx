"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { AD_UNITS, type AdFormat } from "@/lib/ads";

const AD_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "ca-pub-3635656048122177";

/** The ad unit each format uses unless a slot is passed in. */
const DEFAULT_SLOT: Record<AdFormat, string> = {
  display: AD_UNITS.contentDisplay.slot,
  inArticle: AD_UNITS.inArticle.slot,
  multiplex: AD_UNITS.multiplex.slot,
  sidebar: AD_UNITS.sidebar.slot
};

type AdSlotProps = {
  /** display (responsive), inArticle (fluid in-article), multiplex (autorelaxed) or sidebar (fixed box). */
  format?: AdFormat;
  /** Ad-unit ID. Defaults to the unit for the format; an empty string renders nothing. */
  slot?: string;
  /** Written to data-placement, so tests can find each ad and its position. */
  placement?: string;
  /** Size of the ad element itself; used by the sidebar, whose box is measured before it is requested. */
  insStyle?: CSSProperties;
  className?: string;
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/** The data-ad-* attributes for each format, as AdSense documents them. */
function formatAttributes(format: AdFormat): Record<string, string> {
  switch (format) {
    case "inArticle":
      return { "data-ad-layout": "in-article", "data-ad-format": "fluid" };
    case "multiplex":
      return { "data-ad-format": "autorelaxed" };
    case "sidebar":
      // Fixed-size box: no data-ad-format, so AdSense fills the width and height of the element.
      return {};
    default:
      return { "data-ad-format": "auto", "data-full-width-responsive": "true" };
  }
}

/**
 * Renders a single AdSense unit.
 * No slot ID means no ad and no empty box. The wrapper reserves the ad's height (see .ad-slot in
 * globals.css) so nothing below it moves, and collapses if AdSense has no ad to show.
 * The ad is requested only when the slot comes within ~400px of the viewport (lazy loading), so ad
 * scripts do not compete with the page's first paint. A slot that is hidden (display: none, for example
 * a breakpoint-specific copy) never intersects, so it never requests an ad.
 */
export function AdSlot({ format = "display", slot, placement, insStyle, className = "" }: AdSlotProps) {
  const ref = useRef<HTMLElement>(null);
  const unit = slot ?? DEFAULT_SLOT[format];

  useEffect(() => {
    const el = ref.current;
    if (!unit || !el) return;
    // Mirror AdSense's data-ad-status onto the wrapper, so the label shows only for a filled ad and an
    // unfilled slot collapses (CSS :has() does the same in modern browsers).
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
      // Multiplex reserves no height, so it is requested earlier and fills while still below the fold.
      { rootMargin: format === "multiplex" ? "1200px 0px" : "400px 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      watch.disconnect();
    };
  }, [unit, format]);

  if (!unit) return null;

  return (
    <aside ref={ref} aria-label="Advertisement" data-placement={placement} className={`ad-slot ad-slot--${format} ${className}`.trim()}>
      <div className="ad-inner">
        <p className="ad-label">Advertisement</p>
        <ins
          className="adsbygoogle"
          style={{ display: "block", ...(format === "inArticle" ? { textAlign: "center" } : {}), ...insStyle }}
          data-ad-client={AD_CLIENT}
          data-ad-slot={unit}
          {...formatAttributes(format)}
        />
      </div>
    </aside>
  );
}
