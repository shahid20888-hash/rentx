import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { INSIGHTS, INSIGHTS_PUBLISHED, insightPublished } from "@/lib/insights";
import { getPhoto } from "@/lib/photos";
import { TOPIC_LABEL, insightCover, readingMinutes } from "@/lib/articleInfo";
import { PageHero } from "@/components/PageHero";
import { Magazine } from "@/components/interactive/Magazine";

export const metadata: Metadata = buildMetadata({
  title: "Insights: cost-of-living analysis from federal data",
  description:
    "Original analysis of US prices, rents and incomes from BEA and Census data: state rankings, rent vs buy, moving costs, and where to find free help.",
  path: "/insights/"
});

export default function InsightsPage() {
  if (!INSIGHTS_PUBLISHED) notFound();
  const items = INSIGHTS.map((i) => ({
    href: `/insights/${i.slug}/`,
    title: i.meta.title,
    description: i.meta.description,
    chip: TOPIC_LABEL[i.meta.topic],
    minutes: readingMinutes("insights", i.slug),
    date: insightPublished(i.meta),
    updated: i.meta.updatedAt,
    photo: insightCover(i.slug)
  }));
  const categories = Array.from(new Set(items.map((i) => i.chip)));

  return (
    <div className="space-y-12">
      <PageHero
        photo={getPhoto("page-insights")}
        size="compact"
        eyebrow={`${INSIGHTS.length} articles`}
        title="Insights"
        lead="Analysis by Shahid Saleem, built on the same BEA and Census data behind every RentX page. Each article answers one question, shows its tables and cites its sources."
      />
      <Magazine items={items} categories={categories} />
    </div>
  );
}
