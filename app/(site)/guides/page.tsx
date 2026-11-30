import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";
import { primaryButtonClass } from "@/components/ui/Button";

export const metadata: Metadata = buildMetadata({
  title: "Cost of living guides",
  description: "Practical guides for reading cost-of-living data and planning moves.",
  path: "/guides/"
});

export default function GuidesPage() {
  const guides = [...GUIDES].sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1));
  const lastUpdated = "April 27, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Cost of living guides</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">
          Practical, plain-language guides designed to help readers evaluate relocation costs and avoid common budgeting mistakes.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <section aria-label="Guides" className="grid gap-4 md:grid-cols-3">
        {guides.map((guide) => (
          <BubbleCard key={guide.slug} as="article" className="flex flex-col justify-between p-5 text-sm">
            <div className="space-y-2">
              <h2 className="section-title">
                <Link href={`/guides/${guide.slug}`}>{guide.meta.title}</Link>
              </h2>
              <p className="text-xs">{guide.meta.description}</p>
            </div>
            <div className="mt-3">
              <Link href={`/guides/${guide.slug}`} className={primaryButtonClass}>
                Read guide -&gt;
              </Link>
            </div>
          </BubbleCard>
        ))}
      </section>
    </div>
  );
}
