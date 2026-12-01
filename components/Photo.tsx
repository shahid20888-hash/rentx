import type { CSSProperties } from "react";
import type { Photo as PhotoData } from "@/lib/photos";
import { PhotoCredit } from "./PhotoCredit";

type PhotoProps = {
  photo: PhotoData | null;
  /** Responsive sizes attribute, e.g. "(min-width: 1024px) 33vw, 100vw". */
  sizes: string;
  className?: string;
  imgClassName?: string;
  /** Above the fold: load eagerly with high priority (and preload via <link> where used as hero). */
  priority?: boolean;
  /** Fill the parent (parent must be positioned and sized). Otherwise uses the photo's aspect ratio. */
  fill?: boolean;
  credit?: "overlay" | "none";
  alt?: string;
  /** Shared name for View Transitions: the card photo morphs into the next page's hero. */
  transitionName?: string;
  style?: CSSProperties;
};

/**
 * Self-hosted WebP photo with srcset, explicit dimensions (no layout shift), a blurred placeholder
 * and an on-photo credit. Falls back to a soft gradient if a place has no photo yet.
 */
export function Photo({ photo, sizes, className = "", imgClassName = "", priority, fill, credit = "overlay", alt, transitionName, style }: PhotoProps) {
  const wrap = `relative overflow-hidden bg-mist ${fill ? "h-full w-full" : ""} ${className}`.trim();
  if (!photo) {
    return <div aria-hidden="true" className={`${wrap} bg-gradient-to-br from-brand-soft via-mist to-cheaper-soft`} style={style} />;
  }
  return (
    <div className={wrap} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files with our own srcset */}
      <img
        src={photo.src}
        srcSet={photo.srcSet}
        sizes={sizes}
        width={photo.width}
        height={photo.height}
        alt={alt ?? photo.alt}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={`photo-zoom ${fill ? "absolute inset-0 h-full w-full" : "h-auto w-full"} object-cover ${imgClassName}`.trim()}
        style={{
          ...(priority && photo.blur ? { backgroundImage: `url(${photo.blur})`, backgroundSize: "cover" } : {}),
          ...(transitionName ? { viewTransitionName: transitionName } : {})
        }}
      />
      {credit === "overlay" && photo.creditInfo && <PhotoCredit credit={photo.creditInfo} />}
    </div>
  );
}
