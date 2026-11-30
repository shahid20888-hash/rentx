import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: "Disclaimer",
  description: "Important limitations on how you should use RentX cost-of-living information.",
  path: "/disclaimer/"
});

export default function DisclaimerPage() {
  const lastUpdated = "November 30, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Disclaimer</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          RentX publishes informational content for research and education. The material on this website is not legal, tax, investment, or financial advice.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">General Information Only</h2>
          <p>
            Price levels on RentX are the U.S. Bureau of Economic Analysis&apos;s Regional Price Parities; rents, home values
            and incomes are Census Bureau American Community Survey 5-year estimates (2020–2024). Rankings, ratios and
            budget estimates are calculated from those figures as described on our{" "}
            <Link className="text-link" href={"/methodology" as Route}>methodology page</Link>. They describe averages and
            medians for whole metro areas, cities and states, and do not include taxes. Your own costs will depend on the
            neighborhood, your household and current market prices, which can differ from survey figures.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">No Professional Advice</h2>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Financial and legal decisions</h3>
          <p>
            Do not treat this site as a substitute for licensed professional advice. Consult qualified experts before making contractual or financial commitments.
          </p>
          <h3 className="pt-2 font-display text-base font-bold text-ink">External resources</h3>
          <p>
            We may link to third-party websites for convenience. We do not control third-party content and are not responsible for their claims or practices.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Limitation of Responsibility</h2>
          <p>
            By using RentX, you agree that decisions made using this information are your responsibility. We make reasonable efforts to maintain quality but cannot guarantee uninterrupted service or error-free content.
          </p>
          <p>
            Additional legal terms are available in our{" "}
            <Link className="text-link" href="/terms">Terms &amp; Conditions</Link>.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
