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
  imagePath
}: BuildMetadataArgs = {}): Metadata {
  const normalizedPath = path ?? "/";
  const url = new URL(normalizedPath, SITE_URL);
  const metaDescription = normalizeDescription(description ?? DEFAULT_DESCRIPTION);
  const canonical = url.pathname.endsWith("/") ? url.toString() : `${url.toString()}/`;
  const safeTitle = clampTitle(title);

  const fullTitle = title
    ? `${safeTitle} | ${SITE_NAME}`
    : `${SITE_NAME} - Cost of Living in US Cities & States`;
  const resolvedImage = imagePath ?? "/logo-rentx.png";

  return {
    title: {
      default: fullTitle,
      template: `%s | ${SITE_NAME}`
    },
    description: metaDescription,
    metadataBase: new URL(SITE_URL),
    icons: {
      icon: "/favicon.ico",
      apple: "/apple-touch-icon.png"
    },
    alternates: {
      canonical
    },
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
          alt: `${SITE_NAME} - Cost of Living`
        }
      ],
      type: "website"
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