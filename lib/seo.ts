import type { Metadata } from "next";

export const SITE_NAME = "RentX";
const DEFAULT_SITE_URL = "https://rentx.us";

function resolveSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configuredUrl) return DEFAULT_SITE_URL;
  return configuredUrl.replace(/\/$/, "");
}

export const SITE_URL = resolveSiteUrl();

const DEFAULT_DESCRIPTION =
  "Explore cost of living data across US states and cities. Compare housing, utilities, transportation, and more to plan your move or budget.";

const DEFAULT_OG_ALT =
  "Chicago skyline at dusk with the RentX logo and the headline \"Find a city you can afford to love.\"";

type BuildMetadataArgs = {
  title?: string;
  description?: string;
  path?: string;
  imagePath?: string;
  /** Describes the Open Graph image itself (not the page title). */
  imageAlt?: string;
  /** Keep the page out of search results (still followable). */
  noindex?: boolean;
  /** Open Graph type; articles also get their publish date. */
  article?: { publishedTime: string; modifiedTime?: string; author?: string };
};

function clampTitle(rawTitle?: string) {
  if (!rawTitle) return undefined;
  const maxTitleLength = 60;
  return rawTitle.length <= maxTitleLength ? rawTitle : `${rawTitle.slice(0, maxTitleLength - 1).trim()}…`;
}

function normalizeDescription(description: string) {
  // Use each page's own description. No shared boilerplate is appended:
  // identical text on every page reads as templated, low-value content.
  const cleaned = description.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 155) return cleaned;
  const trimmed = cleaned.slice(0, 152);
  return `${trimmed.slice(0, trimmed.lastIndexOf(" ")).trim()}...`;
}

export function buildMetadata({
  title,
  description,
  path,
  imagePath,
  imageAlt,
  noindex,
  article
}: BuildMetadataArgs = {}): Metadata {
  const normalizedPath = path ?? "/";
  const url = new URL(normalizedPath, SITE_URL);
  const metaDescription = normalizeDescription(description ?? DEFAULT_DESCRIPTION);
  const canonical = url.pathname.endsWith("/") ? url.toString() : `${url.toString()}/`;
  const safeTitle = clampTitle(title);

  // Keep the whole <title> within 60 characters: drop the site suffix before cutting the headline.
  const fullTitle = title
    ? title.startsWith(SITE_NAME) && title.length <= 60
      ? title
      : `${title} | ${SITE_NAME}`.length <= 60
      ? `${title} | ${SITE_NAME}`
      : title.length <= 60
        ? title
        : safeTitle!
    : `${SITE_NAME} - Cost of Living in US Cities & States`;
  const resolvedImage = imagePath ?? "/og-default.png";

  return {
    // Absolute so the root layout's title template does not append the site name twice.
    title: { absolute: fullTitle },
    description: metaDescription,
    metadataBase: new URL(SITE_URL),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" }
      ],
      apple: "/apple-touch-icon.png"
    },
    alternates: {
      canonical
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: fullTitle,
      description: metaDescription,
      url: canonical,
      siteName: SITE_NAME,
      images: [
        {
          url: resolvedImage,
          width: 1200,
          height: 630,
          alt: imagePath && imageAlt ? imageAlt : DEFAULT_OG_ALT
        }
      ],
      ...(article
        ? {
            type: "article" as const,
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime ?? article.publishedTime,
            authors: article.author ? [article.author] : undefined
          }
        : { type: "website" as const })
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: metaDescription,
      images: [resolvedImage]
    }
  };
}

export const defaultMetadata: Metadata = buildMetadata();
/** Alt text for an article's social card: the cover photo's description plus the headline printed on it. */
export function ogAlt(photoAlt: string | undefined, headline: string) {
  return photoAlt ? `${photoAlt}, with the headline "${headline}"` : `RentX article card with the headline "${headline}"`;
}

/** Year shown in page titles: the year the site was built (the data years are stated on each page). */
export const TITLE_YEAR = new Date().getUTCFullYear();

/** The first (most descriptive) title variant that fits in 60 characters; the last one otherwise. */
export function fitTitle(variants: string[]): string {
  return variants.find((v) => v.length <= 60) ?? variants[variants.length - 1];
}
