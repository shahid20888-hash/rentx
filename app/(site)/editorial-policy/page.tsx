import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: "Editorial Policy",
  description: "How RentX approaches independence, accuracy, and updates for cost-of-living guides.",
  path: "/editorial-policy/"
});

export default function EditorialPolicyPage() {
  const lastUpdated = "November 30, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Editorial Policy</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          This Editorial Policy explains how RentX develops, reviews, updates, and corrects content so readers can trust the quality of our cost-of-living guidance.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Editorial Principles</h2>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Accuracy and context</h3>
          <p>
            We prioritize factual accuracy and practical context over sensational claims. Figures are presented with clear caveats and methodology notes where relevant.
          </p>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Independence</h3>
          <p>
            Editorial decisions are made independently. Advertising and partnerships do not determine rankings, comparisons, or conclusions.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Data sources</h2>
          <p>
            Place data comes from two federal sources: the U.S. Bureau of Economic Analysis&apos;s Regional Price Parities
            (price levels, US = 100) and the Census Bureau&apos;s American Community Survey 5-year estimates (rents, home
            values and household incomes). Every table and chart names its source and year, and the{" "}
            <Link className="text-link" href={"/methodology" as Route}>methodology page</Link> explains each formula.
          </p>
          <p>
            We never fill gaps with guesses. If a figure is not published by a named public source, or cannot be
            calculated from one, it does not appear on RentX.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">How articles are written</h2>
          <p>
            Articles are researched and written by Shahid Saleem and carry his name and the real publication date. Each
            article cites primary sources (federal and state agencies) with links, uses RentX&apos;s own data for its tables,
            and is written for one specific question rather than adapted from another article. Before publishing, we run
            a duplicate check that compares every pair of articles and guides sentence by sentence.
          </p>
          <p>
            RentX does not publish reviews, testimonials or listings of professionals. Where we point to help, we link to
            official sources such as state license lookups and HUD&apos;s housing counselor list.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Corrections and Updates</h2>
          <p>
            If readers report an error, we investigate the claim, verify sources, and publish corrections as needed. Material updates are reflected on the affected page.
          </p>
          <p>
            You can submit correction requests through our{" "}
            <Link className="text-link" href="/contact">Contact page</Link>.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
