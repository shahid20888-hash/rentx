"use client";

import { useState } from "react";
import type { Credit } from "@/lib/photos";

/**
 * Credit shown on a photo: appears on hover on desktop; on touch screens an ⓘ button toggles it.
 * Links to the photographer/source and the license, as CC BY and CC BY-SA require.
 */
export function PhotoCredit({ credit }: { credit: Credit }) {
  const [open, setOpen] = useState(false);
  const via = credit.source === "Pexels" ? "Pexels" : credit.source;
  return (
    <div className="group/credit absolute bottom-2 right-2 z-10 flex max-w-[calc(100%-1rem)] items-end justify-end">
      <div
        className={`mr-1 rounded-lg bg-ink/75 px-2.5 py-1.5 text-[11px] leading-4 text-white backdrop-blur transition-opacity ${
          open ? "opacity-100" : "pointer-events-none opacity-0 group-hover/credit:pointer-events-auto group-hover/credit:opacity-100"
        } [@media(hover:hover)]:group-hover/credit:pointer-events-auto`}
      >
        <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-white underline-offset-2 hover:underline" onClick={(e) => e.stopPropagation()}>
          {credit.author}
        </a>
        {", "}
        <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="text-white underline-offset-2 hover:underline" onClick={(e) => e.stopPropagation()}>
          {credit.license}
        </a>
        {` · ${via}`}
      </div>
      <button
        type="button"
        aria-label={open ? "Hide photo credit" : "Show photo credit"}
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className="relative -m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white before:absolute before:h-7 before:w-7 before:rounded-full before:bg-ink/60 before:backdrop-blur hover:before:bg-ink/80"
      >
        <span className="relative">i</span>
      </button>
    </div>
  );
}
