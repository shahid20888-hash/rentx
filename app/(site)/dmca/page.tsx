import type { Metadata } from "next";
import Link from "next/link";
import { BubbleCard } from "@/components/BubbleCard";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "DMCA Policy",
  description: "Read the RentX copyright policy and DMCA takedown request process.",
  path: "/dmca/"
});

export default function DmcaPage() {
  const lastUpdated = "April 27, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">DMCA Policy</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          RentX respects intellectual property rights and responds to valid copyright notices in accordance with the Digital Millennium Copyright Act (DMCA).
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Submitting a DMCA Notice</h2>
          <p>
            If you believe your copyrighted work appears on RentX without authorization, send a written notice containing:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Your full legal name and valid contact information.</li>
            <li>Identification of the copyrighted work claimed to be infringed.</li>
            <li>The exact URL or location of the allegedly infringing content.</li>
            <li>A good-faith statement that use is not authorized.</li>
            <li>A statement under penalty of perjury that your notice is accurate.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Where to Send Notices</h2>
          <p>
            Email all DMCA notifications to{" "}
            <a className="text-link" href="mailto:support@rentx.us">support@rentx.us</a>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Counter-Notice and Review</h2>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Notice processing</h3>
          <p>
            After receiving a compliant notice, we may remove or limit access to the disputed material while we review the claim. We may also request additional information from either party.
          </p>
          <p>
            For broader policy context, refer to our{" "}
            <Link className="text-link" href="/terms">Terms &amp; Conditions</Link>.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
