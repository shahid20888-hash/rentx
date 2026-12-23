import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { INSIGHTS, INSIGHTS_PUBLISHED, insightPublished } from "@/lib/insights";
import { getPhoto } from "@/lib/photos";
import { TOPIC_LABEL, insightCover, readingMinutes } from "@/lib/articleInfo";
import { PageHero } from "@/components/PageHero";
import { Magazine } from "@/components/interactive/Magazine";

export const metadata: Metadata = buildMetadata({
  title: "RentX Blog: Cost of Living Insights & Guides",
  description:
    "The RentX blog: original cost of living articles built on BEA and Census data. Salaries by city, state rankings, rent, property taxes and moving costs.",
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
        title="RentX Blog: cost of living insights"
        lead="Analysis by Shahid Saleem, built on the same BEA and Census data behind every RentX page. Each article answers one question, shows its tables and cites its sources."
      />
      <Magazine items={items} categories={categories} />
    </div>
  );
}
