import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuideBySlug } from "@/lib/guides";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { articleSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { getCities, getStates } from "@/lib/data";
import { BubbleCard } from "@/components/BubbleCard";
import { resolveArticleDateLabel } from "@/lib/date";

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
    path: `/guides/${guide.slug}/`
  });
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const Article = guide.Component;
  const author = guide.meta.author ?? "Shahid Saleem";
  // Use updatedAt/publishedAt fallback to keep current-date display consistent.
  const formattedDate = resolveArticleDateLabel(
    guide.meta.updatedAt,
    guide.meta.publishedAt ?? guide.meta.date
  );
  const states = getStates().slice(0, 3);
  const cities = getCities().slice(0, 3);

  const schema = articleSchema({
    title: guide.meta.title,
    description: guide.meta.description,
    slug: guide.slug,
    datePublished: guide.meta.date
  });

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Guides", href: "/guides" },
          { label: guide.meta.title }
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <header className="space-y-4 border-b border-line pb-10">
            <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {guide.meta.title}
            </h1>
            <p className="text-sm text-muted">By {author}, updated {formattedDate}</p>
            <p className="max-w-2xl text-lg leading-relaxed text-ink/80">{guide.meta.description}</p>
          </header>

          <BubbleCard as="article" className="p-6 sm:p-12">
            <div className="mdx-prose">
              <Article />
            </div>
          </BubbleCard>
        </div>

        <div className="space-y-4">
          {guide.meta.toc && guide.meta.toc.length > 0 && (
            <BubbleCard as="aside" className="sticky top-24 p-5">
              <h2 className="font-display text-lg font-bold">On this page</h2>
              <ul className="mt-3 space-y-2 text-sm text-brand-text/85">
                {guide.meta.toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="hover:text-brand-text hover:bg-brand-hover">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </BubbleCard>
          )}
        </div>
      </div>

      <BubbleCard className="p-6 sm:p-8">
        <h2 className="section-title">Helpful links</h2>
        <div className="mt-4 grid gap-6 text-[15px] sm:grid-cols-3">
          <div>
            <p className="mb-2 font-display font-bold text-ink">States</p>
            {states.map((state) => (
              <div key={state.slug}>
                <Link href={`/state/${state.slug}`} className="text-link font-medium">
                  {state.name}
                </Link>
              </div>
            ))}
          </div>
          <div>
            <p className="mb-2 font-display font-bold text-ink">Cities</p>
            {cities.map((city) => (
              <div key={city.slug}>
                <Link href={`/city/${city.slug}`} className="text-link font-medium">
                  {city.cityName}, {city.stateCode}
                </Link>
              </div>
            ))}
          </div>
          <div>
            <p className="mb-2 font-display font-bold text-ink">More</p>
            <Link href="/states" className="text-link block font-medium">
              Browse states
            </Link>
            <Link href="/cities" className="text-link block font-medium">
              Browse cities
            </Link>
            <Link href="/find-a-pro" className="text-link block font-medium">
              Find a Pro
            </Link>
          </div>
        </div>
      </BubbleCard>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </div>
  );
}
