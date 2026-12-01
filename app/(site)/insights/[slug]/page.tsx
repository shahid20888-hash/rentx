import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BubbleCard } from "@/components/BubbleCard";
import { CityCard } from "@/components/CityCard";
import { AdSlot } from "@/components/AdSlot";
import { AD_SLOT_ARTICLE } from "@/lib/ads";
import { buildMetadata } from "@/lib/seo";
import { articleSchema } from "@/lib/schema";
import { getInsightBySlug, INSIGHTS, INSIGHTS_PUBLISHED } from "@/lib/insights";
import { formatDateLabel } from "@/lib/date";
import { getCityBySlug } from "@/lib/data";
import type { City } from "@/lib/data";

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
    title: insight.meta.title,
    description: insight.meta.description,
    path: `/insights/${insight.slug}/`,
    imagePath: insight.meta.coverImage,
    article: { publishedTime: insight.meta.date, modifiedTime: insight.meta.updatedAt, author: insight.meta.author }
  });
}

export default async function InsightDetailPage({ params }: InsightPageProps) {
  const { slug } = await params;
  const insight = getInsightBySlug(slug);
  if (!insight || !INSIGHTS_PUBLISHED) {
    notFound();
  }

  const Article = insight.Component;
  const { meta } = insight;
  const related = (meta.relatedCities ?? []).map((s) => getCityBySlug(s)).filter((c): c is City => Boolean(c));
  const more = INSIGHTS.filter((i) => i.slug !== insight.slug && i.meta.topic === meta.topic).slice(0, 3);
  const moreFallback = more.length ? more : INSIGHTS.filter((i) => i.slug !== insight.slug).slice(0, 3);

  const schema = articleSchema({
    title: meta.title,
    description: meta.description,
    slug: insight.slug,
    datePublished: meta.date,
    dateModified: meta.updatedAt,
    section: "insights",
    author: meta.author,
    image: meta.coverImage
  });

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Insights", href: "/insights" },
          { label: meta.title }
        ]}
      />

      <header className="max-w-3xl space-y-4">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{meta.title}</h1>
        <p className="text-lg leading-relaxed text-ink/80">{meta.description}</p>
        <p className="text-sm text-muted">
          By{" "}
          <Link href="/about" className="font-semibold text-ink">
            {meta.author}
          </Link>
          {" · "}Published {formatDateLabel(meta.date)}
          {meta.updatedAt && meta.updatedAt !== meta.date ? ` · Updated ${formatDateLabel(meta.updatedAt)}` : ""}
        </p>
      </header>

      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <Image src={meta.coverImage} alt={meta.coverAlt} width={1200} height={630} className="h-auto w-full" priority />
      </figure>

      <BubbleCard as="article" className="p-6 sm:p-12">
        <div className="mdx-prose">
          <Article />
        </div>
      </BubbleCard>

      <AdSlot slot={AD_SLOT_ARTICLE} />

      {related.length > 0 && (
        <section aria-labelledby="related-cities" className="space-y-4">
          <h2 id="related-cities" className="section-title">
            Cities in this article
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((c) => (
              <CityCard key={c.slug} name={c.cityName} stateCode={c.stateCode} slug={c.slug} costIndex={c.metro.rpp.all} />
            ))}
          </div>
        </section>
      )}

      {moreFallback.length > 0 && (
        <section aria-labelledby="more-insights" className="space-y-4">
          <h2 id="more-insights" className="section-title">
            Keep reading
          </h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {moreFallback.map((i) => (
              <li key={i.slug} className="border-t-[3px] border-ink pt-4">
                <Link href={`/insights/${i.slug}`} className="font-display text-lg font-bold leading-snug text-ink no-underline hover:text-sign">
                  {i.meta.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  );
}
