import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Use",
  description: "The basic terms for using RentX and its cost-of-living information.",
  path: "/terms/"
});

export default function TermsPage() {
  const lastUpdated = "April 27, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Terms &amp; Conditions</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          These Terms and Conditions govern your use of RentX, including our comparison pages, guides, and other informational content.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Acceptance of Terms</h2>
          <p>
            By using this website, you agree to follow these terms, our{" "}
            <Link className="text-link" href="/privacy-policy">Privacy Policy</Link>, and related legal pages.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Permitted Use</h2>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Lawful and fair use</h3>
          <p>
            You may use RentX for personal research and informational purposes. You agree not to misuse the website, interfere with service operation, or attempt unauthorized access to systems.
          </p>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Independent verification</h3>
          <p>
            Our content is educational and should not be your only source for major financial, housing, legal, or tax decisions.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Content and Liability</h2>
          <p>
            RentX is provided on an &quot;as is&quot; basis. We strive for accuracy but cannot guarantee every figure, estimate, or market condition is complete or current at all times.
          </p>
          <p>
            To the extent permitted by law, RentX and its operators are not liable for losses arising from reliance on site content or links to external resources.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Policy Updates and Jurisdiction</h2>
          <p>
            We may revise these terms as our services evolve. Continued use after changes means you accept the updated terms.
          </p>
          <p>
            These terms are governed by applicable laws in the United States.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
