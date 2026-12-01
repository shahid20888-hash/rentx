import type { ReactNode } from "react";
import type { Photo as PhotoData } from "@/lib/photos";
import { Photo } from "./Photo";

type PageHeroProps = {
  photo: PhotoData | null;
  title: ReactNode;
  eyebrow?: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  /** "tall" for the homepage, "standard" for place and article pages, "compact" for list pages. */
  size?: "tall" | "standard" | "compact";
  /** Matches MorphLink: the card photo the visitor tapped grows into this one. */
  morph?: boolean;
  breadcrumbs?: ReactNode;
};

const heights = {
  tall: "min-h-[86svh] sm:min-h-[640px]",
  standard: "min-h-[440px] sm:min-h-[520px]",
  compact: "min-h-[340px] sm:min-h-[380px]"
};

/**
 * Full-bleed photo hero that sits under the transparent header (id="photo-hero" tells the header).
 * A dark gradient keeps white text above WCAG AA contrast on any photo.
 */
export function PageHero({ photo, title, eyebrow, lead, children, size = "standard", morph, breadcrumbs }: PageHeroProps) {
  return (
    <section id="photo-hero" className={`full-bleed relative -mt-24 flex items-end overflow-hidden bg-ink text-white sm:-mt-28 ${heights[size]}`}>
      <div className="absolute inset-0">
        <Photo photo={photo} sizes="100vw" fill priority credit="overlay" transitionName={morph ? "hero-photo" : undefined} className="h-full" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/35" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-transparent" />
      <div className="relative mx-auto w-full max-w-site px-5 pb-10 pt-32 sm:px-6 sm:pb-14 lg:px-8">
        {breadcrumbs}
        {eyebrow && <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.14em] text-white/80">{eyebrow}</p>}
        <h1 className={`max-w-4xl font-display font-semibold leading-[1.04] tracking-tight text-white ${size === "tall" ? "text-[2.75rem] sm:text-7xl" : "text-[2.4rem] sm:text-6xl"}`}>{title}</h1>
        {lead && <div className="mt-4 max-w-2xl text-lg leading-relaxed text-white/90 sm:text-xl">{lead}</div>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
