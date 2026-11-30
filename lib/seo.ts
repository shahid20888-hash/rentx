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

type BuildMetadataArgs = {
  title?: string;
  description?: string;
  path?: string;
  imagePath?: string;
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
  if (cleaned.length <= 160) return cleaned;
  const trimmed = cleaned.slice(0, 157);
  return `${trimmed.slice(0, trimmed.lastIndexOf(" ")).trim()}...`;
}

export function buildMetadata({
  title,
  description,
  path,
  imagePath,
  noindex,
  article
}: BuildMetadataArgs = {}): Metadata {
  const normalizedPath = path ?? "/";
  const url = new URL(normalizedPath, SITE_URL);
  const metaDescription = normalizeDescription(description ?? DEFAULT_DESCRIPTION);
  const canonical = url.pathname.endsWith("/") ? url.toString() : `${url.toString()}/`;
  const safeTitle = clampTitle(title);

  const fullTitle = title
    ? `${safeTitle} | ${SITE_NAME}`
    : `${SITE_NAME} - Cost of Living in US Cities & States`;
  const resolvedImage = imagePath ?? "/og-default.png";

  return {
    // Absolute so the root layout's title template does not append the site name twice.
    title: { absolute: fullTitle },
    description: metaDescription,
    metadataBase: new URL(SITE_URL),
    icons: {
      icon: "/favicon.ico",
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
          alt: title ? `${title} | ${SITE_NAME}` : `${SITE_NAME}: cost of living in US cities and states`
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
      site: "@rentx_us",
      creator: "@rentx_us",
      images: [resolvedImage]
    }
  };
}

export const defaultMetadata: Metadata = buildMetadata();