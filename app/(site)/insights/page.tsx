import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { INSIGHTS, INSIGHTS_PUBLISHED } from "@/lib/insights";
import { notFound } from "next/navigation";
import { BubbleCard } from "@/components/BubbleCard";
import { primaryButtonClass } from "@/components/ui/Button";

export const metadata: Metadata = buildMetadata({
  title: "Insights",
  description: "Read in-depth US cost-of-living insights, methods, and planning guides.",
  path: "/insights/"
});

export default function InsightsPage() {
  if (!INSIGHTS_PUBLISHED) notFound();
  const insights = [...INSIGHTS].sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1));
  const lastUpdated = "April 27, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">RentX Insights</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">
          Research-backed analysis focused on U.S. affordability trends, relocation planning, and transparent methodology notes.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {insights.map((item) => (
          <BubbleCard key={item.slug} as="article" className="space-y-3 p-5">
            <h2 className="font-display text-xl font-bold">{item.meta.title}</h2>
            <p className="text-sm">{item.meta.description}</p>
            <Link href={`/insights/${item.slug}`} className={primaryButtonClass}>
              Read article
            </Link>
          </BubbleCard>
        ))}
      </section>
    </div>
  );
}
