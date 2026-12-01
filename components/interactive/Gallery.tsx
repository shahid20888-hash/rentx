"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Photo as PhotoData } from "@/lib/photos";
import { Photo } from "../Photo";

/** Photo gallery with an accessible lightbox: Esc closes, arrow keys move, focus returns to the thumbnail. */
export function Gallery({ photos, title }: { photos: PhotoData[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    const i = index;
    setIndex(null);
    if (i !== null) triggers.current[i]?.focus();
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setIndex((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft") setIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
      if (e.key === "Tab") e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, photos.length, close]);

  if (!photos.length) return null;
  const current = index === null ? null : photos[index];

  return (
    <>
      <ul className={`grid gap-3 ${photos.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {photos.map((p, i) => (
          <li key={p.id} className={i === 0 && photos.length >= 3 ? "sm:col-span-2 sm:row-span-2" : ""}>
            <button
              ref={(el) => {
                triggers.current[i] = el;
              }}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Open photo ${i + 1} of ${photos.length}: ${p.alt}`}
              className="photo-card group block h-full w-full"
            >
              <Photo photo={p} sizes={i === 0 ? "(min-width: 640px) 66vw, 100vw" : "(min-width: 640px) 33vw, 100vw"} credit="none" className={`h-full ${i === 0 ? "aspect-[4/3] sm:aspect-auto" : "aspect-[4/3]"}`} fill />
            </button>
          </li>
        ))}
      </ul>
      {current &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label={`${title} photos`} className="animate-fade-in fixed inset-0 z-[70] flex items-center justify-center bg-ink/90 p-4">
            <button type="button" aria-hidden="true" tabIndex={-1} onClick={close} className="absolute inset-0 h-full w-full cursor-default" />
            <figure className="animate-bubble-in relative w-full max-w-5xl">
              <Photo photo={current} sizes="100vw" credit="overlay" className="rounded-2xl" />
              <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm text-white/85">
                <span>{current.alt}</span>
                <span className="tabular-nums">
                  {index! + 1} / {photos.length}
                </span>
              </figcaption>
            </figure>
            <div className="absolute right-4 top-4 flex gap-2">
              {photos.length > 1 && (
                <>
                  <button type="button" aria-label="Previous photo" onClick={() => setIndex((i) => (i! - 1 + photos.length) % photos.length)} className="press h-11 w-11 rounded-full bg-white/15 text-xl text-white hover:bg-white/25">
                    ‹
                  </button>
                  <button type="button" aria-label="Next photo" onClick={() => setIndex((i) => (i! + 1) % photos.length)} className="press h-11 w-11 rounded-full bg-white/15 text-xl text-white hover:bg-white/25">
                    ›
                  </button>
                </>
              )}
              <button ref={closeBtn} type="button" aria-label="Close photos" onClick={close} className="press h-11 w-11 rounded-full bg-white text-xl text-ink">
                ×
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
