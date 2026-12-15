"use client";

import { useEffect, useRef, useState } from "react";
import { AdSlot } from "./AdSlot";

const MAX_HEIGHT = 600;
const MIN_HEIGHT = 250;
/** sticky top-28 (7rem) plus breathing room under the box. */
const TOP_OFFSET = 112 + 32;

/**
 * Vertical ad under the sticky "On this page" list in the article sidebar (lg screens and up).
 * Before the ad is requested, the box is sized to the height left in the window under the list
 * (at most 600px), so the sticky column never runs past the window. If less than 250px is left, or the
 * sidebar is hidden (mobile), no ad is placed.
 */
export function SidebarAd() {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.offsetParent === null) return; // sidebar hidden below lg
    const above = el.previousElementSibling instanceof HTMLElement ? el.previousElementSibling.offsetHeight + 48 : 0;
    const room = Math.min(MAX_HEIGHT, window.innerHeight - TOP_OFFSET - above - 32);
    if (room >= MIN_HEIGHT) setHeight(Math.floor(room));
  }, []);

  return (
    <div ref={ref} className="mt-12">
      {height !== null && <AdSlot format="sidebar" placement="article-sidebar" insStyle={{ width: "100%", height }} />}
    </div>
  );
}
