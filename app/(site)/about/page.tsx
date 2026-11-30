import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: "About RentX",
  description: "Learn how RentX approaches cost-of-living data and independent editorial standards.",
  path: "/about/"
});

export default function AboutPage() {
  const lastUpdated = "April 27, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">About RentX</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          RentX is an independent digital publication focused on U.S. cost-of-living research, relocation planning, and practical budgeting insights.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Who We Are</h2>
          <p>
            Our mission is to help readers compare cities and states with transparent information instead of marketing hype. We publish independent content for students, renters, families, and professionals evaluating where to live.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">What We Publish</h2>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Mission and vision</h3>
          <p>
            Our mission is to make relocation decisions less stressful through understandable cost-of-living analysis. Our vision is a transparent, user-first platform where people can compare places confidently.
          </p>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Core coverage</h3>
          <p>
            RentX covers housing, transportation, groceries, utilities, healthcare, and lifestyle expenses through city profiles, state overviews, comparisons, and editorial guides.
          </p>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Editorial standards</h3>
          <p>
            We apply documented editorial practices for sourcing, updates, and corrections. Read our{" "}
            <Link className="text-link" href="/editorial-policy">Editorial Policy</Link> for details.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Ownership and Transparency</h2>
          <p>
            RentX operates as an independent informational website. We may use advertising to support operations, but paid relationships do not control editorial conclusions.
          </p>
          <p>
            For support, partnership inquiries, or corrections, contact{" "}
            <a className="text-link" href="mailto:support@rentx.us">support@rentx.us</a> or use our{" "}
            <Link className="text-link" href="/contact">Contact page</Link>.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
