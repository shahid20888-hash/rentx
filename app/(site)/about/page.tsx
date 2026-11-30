import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: "About RentX",
  description: "RentX is run by Shahid Saleem and built only from BEA and Census data. Who runs the site, why it exists, how the numbers are produced and how to reach us.",
  path: "/about/"
});

export default function AboutPage() {
  const lastUpdated = "November 30, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">About RentX</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          RentX is an independent site that compares the cost of living in US cities and states using official federal statistics.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Who runs RentX</h2>
          <p>
            RentX is written and maintained by Shahid Saleem. He builds the site, rebuilds the data when new federal
            figures are released, and writes and signs every article. There is no larger team behind the site, and no
            article is published under a made-up name.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Why the site exists</h2>
          <p>
            Most cost-of-living calculators show a single score without saying where it came from. RentX exists to give
            people planning a move a free starting point built only from public, checkable statistics, with the source
            and year printed under every table, so you can see exactly what a number does and does not measure.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">How the data is produced</h2>
          <p>
            Price levels come from the U.S. Bureau of Economic Analysis&apos;s Regional Price Parities. Rents, home values and
            household incomes come from the Census Bureau&apos;s American Community Survey. The original agency files are
            converted by a script, without manual edits, into the figures you see on{" "}
            <Link className="text-link" href="/cities">city</Link> and <Link className="text-link" href="/states">state</Link> pages. The{" "}
            <Link className="text-link" href={"/methodology" as Route}>methodology page</Link> lists every source, formula and limit.
          </p>
          <p>
            RentX does not invent figures, reviews or local professionals. When we cannot source a number, we leave it
            out. Our <Link className="text-link" href="/editorial-policy">editorial policy</Link> explains how articles
            are researched and corrected.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Advertising and contact</h2>
          <p>
            RentX is supported by advertising. Advertisers do not see articles before publication and have no say in
            rankings or conclusions. See the <Link className="text-link" href="/advertising-disclosure">advertising disclosure</Link>.
          </p>
          <p>
            Questions, corrections or feedback: email{" "}
            <a className="text-link" href="mailto:support@rentx.us">support@rentx.us</a> or use the{" "}
            <Link className="text-link" href="/contact">contact form</Link>.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
