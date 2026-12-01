import Link from "next/link";
import type { Route } from "next";
import { cityHero, getPhoto, stateHero } from "@/lib/photos";
import { CITIES, STATES } from "@/lib/data";
import { Photo } from "../Photo";

/**
 * Inline photo of a place named in an article, with a caption and a link to its RentX page.
 *   <PlacePhoto slug="austin-tx" caption="..." />          city
 *   <PlacePhoto state="texas" caption="..." />             state
 *   <PlacePhoto photo="cover-..." caption="..." />         any photo id
 */
export function PlacePhoto({ slug, state, photo, caption }: { slug?: string; state?: string; photo?: string; caption: string }) {
  const p = slug ? cityHero(slug) : state ? stateHero(state) : getPhoto(photo);
  const city = slug ? CITIES.find((c) => c.slug === slug) : undefined;
  const st = state ? STATES.find((s) => s.slug === state) : undefined;
  const href = city ? `/city/${city.slug}/` : st ? `/state/${st.slug}/` : null;
  if (!p) return null;
  return (
    <figure className="not-prose my-10">
      <Photo photo={p} sizes="(min-width: 768px) 68ch, 100vw" credit="overlay" className="rounded-card" />
      <figcaption className="mt-3 text-[15px] leading-relaxed text-muted">
        {caption}
        {href && (
          <>
            {" "}
            <Link href={href as Route} className="font-semibold text-brand no-underline hover:underline">
              {city ? `${city.cityName} data` : `${st?.name} data`} →
            </Link>
          </>
        )}
      </figcaption>
    </figure>
  );
}
