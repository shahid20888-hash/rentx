import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { getPhoto } from "@/lib/photos";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { AUTHOR_BIO, AUTHOR_SIGNATURE } from "@/lib/author";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: "About RentX",
  description: "RentX is run by Shahid Saleem and built only from BEA and Census data. Who runs the site, why it exists, how the numbers are produced and how to reach us.",
  path: "/about/"
});

export default function AboutPage() {
  const lastUpdated = "December 2, 2026";

  return (
    <div className="space-y-10">
      <PageHero
        photo={getPhoto("page-about")}
        size="compact"
        eyebrow={`Last updated: ${lastUpdated}`}
        title="About RentX"
        lead="RentX is an independent site that compares the cost of living in US cities and states using official federal statistics."
      />

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Who runs RentX</h2>
          <p>
            RentX was founded and is run by{" "}
            <Link className="text-link" href="/author/shahid-saleem">
              Shahid Saleem
            </Link>
            , its only writer and editor. That work covers building the site, rebuilding the data when BEA and the Census
            Bureau release new figures, and researching, writing and signing every article and guide. There is no larger
            team behind the site, and no article is published under a made-up name.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">About the author: why I built RentX</h2>
          {AUTHOR_BIO.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
          <p className="font-semibold text-ink">{AUTHOR_SIGNATURE}</p>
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
          <h2 className="font-display text-xl font-bold">How RentX makes money</h2>
          <p>
            RentX is free to read and is paid for by Google AdSense ads only. Google chooses the ads; advertisers do not see
            articles before publication and have no say in rankings or conclusions. RentX has no paid listings, referral
            fees, sponsored articles or affiliate links. See the{" "}
            <Link className="text-link" href="/advertising-disclosure">
              advertising disclosure
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">How &ldquo;Get local help&rdquo; works</h2>
          <p>
            RentX does not list or recommend professionals. The{" "}
            <Link className="text-link" href="/find-a-pro">
              Get local help
            </Link>{" "}
            page and the help panel on each city page point to three free, independent resources: a Google Maps search for
            real estate agents in that city, the official license lookup run by each state, and HUD-approved housing
            counselors. If you send the help form, your message comes to RentX only, and we reply with pointers to those
            official resources. We never pass your details to agents.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Contact</h2>
          <p>
            Questions, corrections or feedback: email{" "}
            <a className="text-link" href="mailto:support@rentx.us">
              support@rentx.us
            </a>{" "}
            or use the{" "}
            <Link className="text-link" href="/contact">
              contact form
            </Link>
            . We aim to reply within two to three business days.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
