import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: "Editorial Policy",
  description: "How RentX approaches independence, accuracy, and updates for cost-of-living guides.",
  path: "/editorial-policy/"
});

export default function EditorialPolicyPage() {
  const lastUpdated = "April 27, 2026";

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
          <h2 className="font-display text-xl font-bold">Content Sources and Review</h2>
          <p>
            We rely on reputable data sources such as public records, official reports, and established market datasets. Content is reviewed for clarity, consistency, and compliance before publication.
          </p>
          <p>
            When sponsored content exists, it is clearly identified to avoid confusion between paid placements and independent editorial material.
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
