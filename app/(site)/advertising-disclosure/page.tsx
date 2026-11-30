import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: "Advertising Disclosure",
  description: "Learn how advertising supports RentX and how editorial independence is protected.",
  path: "/advertising-disclosure/"
});

export default function AdvertisingDisclosurePage() {
  const lastUpdated = "April 27, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Advertising Disclosure</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          This page explains how advertising may appear on RentX and how we maintain editorial independence and reader trust.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">How RentX Is Supported</h2>
          <p>
            RentX may earn revenue from advertising placements. This support helps us maintain free access to educational cost-of-living content.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Editorial Independence</h2>
          <h3 className="pt-2 font-display text-base font-bold text-ink">No paid ranking manipulation</h3>
          <p>
            Advertisers and sponsors do not control our rankings, conclusions, or comparisons. Editorial decisions are made independently by our content team.
          </p>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Clear ad labeling</h3>
          <p>
            We label ad sections clearly and avoid excessive ad density to keep the reading experience clean and useful.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Related Policies</h2>
          <p>
            For additional details, review our{" "}
            <Link className="text-link" href="/editorial-policy">Editorial Policy</Link>,{" "}
            <Link className="text-link" href="/privacy-policy">Privacy Policy</Link>, and{" "}
            <Link className="text-link" href="/cookie-policy">Cookie Policy</Link>.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
