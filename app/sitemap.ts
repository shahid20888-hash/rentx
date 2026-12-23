import type { MetadataRoute } from "next";
import { getCities, getStates } from "@/lib/data";
import { GUIDES } from "@/lib/guides";
import { INSIGHTS, INSIGHTS_PUBLISHED } from "@/lib/insights";
import { getIndexedPairs } from "@/lib/comparePairs";

// Generated at build time for the static export.
export const dynamic = "force-static";

const BASE_URL = "https://rentx.us";
// Last real content change for pages without their own date (data pages, hubs, policies). A fixed date,
// not the build time: a lastmod that changes on every deploy tells Google nothing. Update it when page
// content actually changes.
const NOW = new Date("2026-12-15T00:00:00.000Z");
// Last rebuild of the BEA or Census figures: for the pages that show them (home, hubs, states, cities, comparisons).
const DATA_UPDATED = new Date("2026-12-22T00:00:00.000Z");
// Last change to the text or sections of the home, compare, blog, city, state and comparison pages.
const PAGES_UPDATED = new Date("2026-12-23T00:00:00.000Z");

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

type SitemapEntryOptions = {
  changeFrequency: ChangeFrequency;
  lastModified?: Date;
  priority: number;
};

function buildUrl(path: string) {
  return new URL(path, BASE_URL).toString();
}

function buildEntry(path: string, options: SitemapEntryOptions): MetadataRoute.Sitemap[number] {
  return {
    url: buildUrl(path),
    lastModified: options.lastModified ?? NOW,
    changeFrequency: options.changeFrequency,
    priority: options.priority
  };
}

function resolveArticleDate(updatedAt?: string, publishedAt?: string, date?: string) {
  return new Date(updatedAt ?? publishedAt ?? date ?? NOW.toISOString());
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = [
    buildEntry("/", { lastModified: PAGES_UPDATED, changeFrequency: "daily", priority: 1 }),
    buildEntry("/states/", { lastModified: DATA_UPDATED, changeFrequency: "weekly", priority: 0.9 }),
    buildEntry("/cities/", { lastModified: DATA_UPDATED, changeFrequency: "weekly", priority: 0.9 }),
    buildEntry("/guides/", { changeFrequency: "weekly", priority: 0.9 }),
    ...(INSIGHTS_PUBLISHED ? [buildEntry("/insights/", { lastModified: PAGES_UPDATED, changeFrequency: "weekly", priority: 0.9 })] : []),
    buildEntry("/compare/", { lastModified: PAGES_UPDATED, changeFrequency: "weekly", priority: 0.8 }),
    buildEntry("/methodology/", { lastModified: PAGES_UPDATED, changeFrequency: "monthly", priority: 0.6 }),
    buildEntry("/image-credits/", { changeFrequency: "monthly", priority: 0.3 }),
    buildEntry("/find-a-pro/", { changeFrequency: "weekly", priority: 0.7 }),
    buildEntry("/about/", { changeFrequency: "monthly", priority: 0.5 }),
    buildEntry("/contact/", { changeFrequency: "monthly", priority: 0.4 }),
    buildEntry("/privacy-policy/", { changeFrequency: "yearly", priority: 0.2 }),
    buildEntry("/terms/", { changeFrequency: "yearly", priority: 0.2 }),
    buildEntry("/disclaimer/", { changeFrequency: "yearly", priority: 0.2 }),
    buildEntry("/editorial-policy/", { changeFrequency: "monthly", priority: 0.4 }),
    buildEntry("/cookie-policy/", { changeFrequency: "yearly", priority: 0.2 }),
    buildEntry("/dmca/", { changeFrequency: "yearly", priority: 0.2 }),
    buildEntry("/accessibility/", { changeFrequency: "yearly", priority: 0.2 }),
    buildEntry("/author/shahid-saleem/", { changeFrequency: "monthly", priority: 0.4 }),
    buildEntry("/advertising-disclosure/", { changeFrequency: "yearly", priority: 0.2 })
  ];

  const stateEntries = getStates().map((state) =>
    buildEntry(`/state/${state.slug}/`, {
      lastModified: PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 0.8
    })
  );

  const cityEntries = getCities().map((city) =>
    buildEntry(`/city/${city.slug}/`, {
      lastModified: PAGES_UPDATED,
      changeFrequency: "weekly",
      priority: 0.8
    })
  );

  const guideEntries = GUIDES.map((guide) =>
    buildEntry(`/guides/${guide.slug}/`, {
      lastModified: resolveArticleDate(guide.meta.updatedAt, guide.meta.publishedAt, guide.meta.date),
      changeFrequency: "monthly",
      priority: 0.85
    })
  );

  const insightEntries = (INSIGHTS_PUBLISHED ? INSIGHTS : []).map((insight) =>
    buildEntry(`/insights/${insight.slug}/`, {
      lastModified: resolveArticleDate(insight.meta.updatedAt, insight.meta.publishedAt, insight.meta.date),
      changeFrequency: "monthly",
      priority: 0.85
    })
  );

  // Only curated pairs go in the sitemap, so search engines are not flooded with near-duplicate URLs.
  const compareEntries = getIndexedPairs().map((pair) =>
    buildEntry(`/compare/${pair}/`, {
      lastModified: PAGES_UPDATED,
      changeFrequency: "monthly",
      priority: 0.6
    })
  );

  return [
    ...staticEntries,
    ...stateEntries,
    ...cityEntries,
    ...guideEntries,
    ...insightEntries,
    ...compareEntries
  ];
}
