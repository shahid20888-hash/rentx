import type { PlaceSummary } from "@/lib/placeSummary";
import { USMapInteractive } from "./USMapInteractive";
import { mapFill } from "@/lib/mapFill";

type MapState = { code: string; d: string; cx: number; cy: number; place: PlaceSummary };

/**
 * Choropleth of BEA price levels by state. The SVG is rendered on the server (the paths are not sent
 * again as client data); a small client wrapper adds hover/tap bubbles and keyboard support.
 */
export function USMap({ states, viewBox }: { states: MapState[]; viewBox: string }) {
  const places = Object.fromEntries(states.map((s) => [s.code, s.place]));
  return (
    <USMapInteractive places={places}>
      <svg viewBox={viewBox} role="img" aria-label="Map of US states coloured by overall price level" className="h-auto w-full">
        {states.map((s) => (
          <path
            key={s.code}
            d={s.d}
            data-code={s.code}
            fill={mapFill(s.place.priceLevel)}
            stroke="#FFFFFF"
            strokeWidth={1}
            className="cursor-pointer transition-[stroke,stroke-width] duration-150 hover:brightness-95 focus:outline-none"
            tabIndex={0}
            role="button"
            aria-label={`${s.place.name}, price level ${s.place.priceLevel.toFixed(1)}`}
          />
        ))}
      </svg>
    </USMapInteractive>
  );
}
