import type { ReactNode } from "react";
import { AdSlot } from "./AdSlot";

/** One grid layout: its column count and the classes that show an ad row only at that breakpoint. */
export type FeedBreakpoint = { cols: number; show: string };

/** Rows of cards between the first ad and the middle one, so two ads are never in one screen. */
const MIN_ROWS_BETWEEN = 3;

/**
 * Item indexes before which an in-feed ad goes, for one column count:
 * after the first 2 rows, and between rows near the middle of a long grid.
 */
function adRows(count: number, cols: number): { index: number; placement: string }[] {
  const rows = Math.ceil(count / cols);
  const out: { index: number; placement: string }[] = [];
  if (rows < 3) return out; // at least one row of cards after the ad
  out.push({ index: 2 * cols, placement: "list-after-row-2" });
  const middle = Math.round(rows / 2);
  if (middle - 2 >= MIN_ROWS_BETWEEN && rows - middle >= 2) out.push({ index: middle * cols, placement: "list-middle" });
  return out;
}

/**
 * Full-width ad rows to render before grid item `index`. Each breakpoint gets its own copy, shown only
 * at that breakpoint, so the ad always falls between whole rows. Hidden copies never request an ad.
 */
export function feedAdsBefore(index: number, count: number, breakpoints: FeedBreakpoint[]): ReactNode[] {
  return breakpoints.flatMap(({ cols, show }) =>
    adRows(count, cols)
      .filter((a) => a.index === index)
      .map((a) => (
        <li key={`ad-${cols}-${a.placement}`} className={`col-span-full ${show}`}>
          <AdSlot format="display" placement={a.placement} />
        </li>
      ))
  );
}
