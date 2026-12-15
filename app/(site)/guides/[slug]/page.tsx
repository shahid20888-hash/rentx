import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GUIDES, getGuideBySlug } from "@/lib/guides";
import { INSIGHTS } from "@/lib/insights";
import { articleSchema } from "@/lib/schema";
import { buildMetadata, ogAlt } from "@/lib/seo";
import { TOPIC_LABEL, guideCover, insightCover, readingMinutes } from "@/lib/articleInfo";
import { tocFor } from "@/lib/toc";
import { ArticleLayout } from "@/components/ArticleLayout";
import { AdSlot } from "@/components/AdSlot";
import { NextCompare } from "@/components/NextCompare";
import { articleNextLinks } from "@/lib/nextLinks";

type GuidePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return { title: "Guide not found" };
  }

  return buildMetadata({
    title: guide.meta.title,
    description: guide.meta.description,
    path: `/guides/${guide.slug}/`,
    imagePath: `/images/og/guide-${guide.slug}.jpg`,
    imageAlt: ogAlt(guideCover(guide.slug)?.alt, guide.meta.title),
    article: { publishedTime: guide.meta.date, modifiedTime: guide.meta.updatedAt, author: guide.meta.author }
  });
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const Article = guide.Component;
  const idx = GUIDES.findIndex((g) => g.slug === guide.slug);
  const nextGuide = GUIDES[(idx + 1) % GUIDES.length];
  const related = [
    ...GUIDES.filter((g) => g.slug !== guide.slug).map((g) => ({ href: `/guides/${g.slug}/`, title: g.meta.title, chip: "Guide", minutes: readingMinutes("guides", g.slug), photo: guideCover(g.slug) })),
    ...INSIGHTS.slice(0, 1).map((i) => ({ href: `/insights/${i.slug}/`, title: i.meta.title, chip: TOPIC_LABEL[i.meta.topic], minutes: readingMinutes("insights", i.slug), photo: insightCover(i.slug) }))
  ].slice(0, 3);

  const schema = articleSchema({
    title: guide.meta.title,
    description: guide.meta.description,
    slug: guide.slug,
    datePublished: guide.meta.date,
    dateModified: guide.meta.updatedAt,
    author: guide.meta.author,
    image: `/images/og/guide-${guide.slug}.jpg`
  });

  return (
    <>
      <ArticleLayout
        kind="Guides"
        basePath="/guides"
        slug={guide.slug}
        title={guide.meta.title}
        description={guide.meta.description}
        chip="Moving guide"
        author={guide.meta.author ?? "Shahid Saleem"}
        date={guide.meta.date}
        updated={guide.meta.updatedAt}
        minutes={readingMinutes("guides", guide.slug)}
        cover={guideCover(guide.slug)}
        toc={tocFor("guides", guide.slug)}
        related={related}
        after={
          <>
            <AdSlot format="multiplex" placement="article-multiplex" />
            <div className="mt-14">
              <NextCompare links={articleNextLinks()} />
            </div>
          </>
        }
        next={{ href: `/guides/${nextGuide.slug}/`, title: nextGuide.meta.title, minutes: readingMinutes("guides", nextGuide.slug), photo: guideCover(nextGuide.slug) }}
      >
        <Article />
      </ArticleLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}
