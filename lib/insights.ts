/**
 * Insights are switched off until each article is rewritten as original, specific content.
 * The current drafts share most of their paragraphs with each other, which AdSense and Google
 * treat as low-value content. Set this to true only after the rewrite.
 */
export const INSIGHTS_PUBLISHED = false;

export type InsightMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
  coverImage: string;
  coverAlt: string;
  coverCaption: string;
};

export type InsightDefinition = {
  slug: string;
  meta: InsightMeta;
  Component: (props: Record<string, unknown>) => JSX.Element;
};

export const INSIGHTS: InsightDefinition[] = [];

export function getInsightBySlug(slug: string): InsightDefinition | undefined {
  return INSIGHTS.find((insight) => insight.slug === slug);
}


