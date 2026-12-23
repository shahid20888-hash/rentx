import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata, ogAlt } from "@/lib/seo";
import { articleSchema, datasetSchema } from "@/lib/schema";
import { getInsightBySlug, INSIGHTS, INSIGHTS_PUBLISHED, insightPublished } from "@/lib/insights";
import { getCityBySlug } from "@/lib/data";
import { citySummary } from "@/lib/placeSummary";
import { TOPIC_LABEL, insightCover, readingMinutes } from "@/lib/articleInfo";
import { tocFor } from "@/lib/toc";
import { ArticleLayout } from "@/components/ArticleLayout";
import { PlaceCard } from "@/components/interactive/PlaceCard";
import { FAQ } from "@/components/FAQ";
import { AdSlot } from "@/components/AdSlot";
import { NextCompare } from "@/components/NextCompare";
import { SalaryCalculator } from "@/components/mdx/SalaryCalculator";
import { articleNextLinks } from "@/lib/nextLinks";

type InsightPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return (INSIGHTS_PUBLISHED ? INSIGHTS : []).map((insight) => ({ slug: insight.slug }));
}

export async function generateMetadata({ params }: InsightPageProps): Promise<Metadata> {
  const { slug } = await params;
  const insight = getInsightBySlug(slug);
  if (!insight) {
    return { title: "Insight not found" };
  }
  return buildMetadata({
    title: insight.meta.seoTitle ?? insight.meta.title,
    description: insight.meta.description,
    path: `/insights/${insight.slug}/`,
    imagePath: `/images/og/insight-${insight.slug}.jpg`,
    imageAlt: ogAlt(insightCover(insight.slug)?.alt, insight.meta.title),
    article: { publishedTime: insightPublished(insight.meta), modifiedTime: insight.meta.updatedAt ?? insightPublished(insight.meta), author: insight.meta.author }
  });
}

const card = (i: (typeof INSIGHTS)[number]) => ({
  href: `/insights/${i.slug}/`,
  title: i.meta.title,
  chip: TOPIC_LABEL[i.meta.topic],
  minutes: readingMinutes("insights", i.slug),
  photo: insightCover(i.slug)
});

export default async function InsightDetailPage({ params }: InsightPageProps) {
  const { slug } = await params;
  const insight = getInsightBySlug(slug);
  if (!insight || !INSIGHTS_PUBLISHED) {
    notFound();
  }

  const Article = insight.Component;
  const { meta } = insight;
  const places = (meta.relatedCities ?? []).map((s) => getCityBySlug(s)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  const idx = INSIGHTS.findIndex((i) => i.slug === insight.slug);
  const sameTopic = INSIGHTS.filter((i) => i.slug !== insight.slug && i.meta.topic === meta.topic);
  const others = INSIGHTS.filter((i) => i.slug !== insight.slug && i.meta.topic !== meta.topic);
  const related = [...sameTopic, ...others].slice(0, 3).map(card);
  const next = card(INSIGHTS[(idx + 1) % INSIGHTS.length]);

  const schema = articleSchema({
    title: meta.title,
    description: meta.description,
    slug: insight.slug,
    datePublished: insightPublished(meta),
    dateModified: meta.updatedAt,
    section: "insights",
    author: meta.author,
    image: `/images/og/insight-${insight.slug}.jpg`
  });

  return (
    <>
      <ArticleLayout
        kind="Insights"
        basePath="/insights"
        slug={insight.slug}
        title={meta.title}
        description={meta.description}
        chip={TOPIC_LABEL[meta.topic]}
        author={meta.author}
        date={insightPublished(meta)}
        updated={meta.updatedAt}
        minutes={readingMinutes("insights", insight.slug)}
        cover={insightCover(insight.slug)}
        toc={tocFor("insights", insight.slug)}
        keyNumbers={meta.keyNumbers}
        tool={
          insight.slug === "salary-comparison-by-city"
            ? { id: "salary-comparison-calculator", heading: "Salary comparison calculator", node: <SalaryCalculator /> }
            : undefined
        }
        related={related}
        next={next}
        after={
          <>
            {meta.faq && meta.faq.length > 0 && (
              <div className="mt-14">
                <FAQ items={meta.faq} />
              </div>
            )}
            <AdSlot format="multiplex" placement="article-multiplex" />
            {places.length > 0 && (
              <section aria-labelledby="places-heading" className="mt-14">
                <h2 id="places-heading" className="section-title">
                  Places in this article
                </h2>
                <ul className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 xl:grid-cols-3">
                  {places.map((c) => (
                    <li key={c.slug} className="w-[78vw] max-w-[320px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                      <PlaceCard place={citySummary(c)} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="mt-14">
              <NextCompare links={articleNextLinks(meta.relatedCities)} />
            </div>
          </>
        }
      >
        <Article />
      </ArticleLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {meta.dataset && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(datasetSchema({ ...meta.dataset, pagePath: `/insights/${insight.slug}/`, dateModified: meta.updatedAt ?? insightPublished(meta) }))
          }}
        />
      )}
    </>
  );
}
