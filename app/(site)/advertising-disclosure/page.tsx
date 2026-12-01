import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { LEGAL_UPDATED, LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = buildMetadata({
  title: "Advertising Disclosure",
  description: "RentX is paid for by Google AdSense ads only. No paid listings, no referral fees and no affiliate links. How the Get local help feature works.",
  path: "/advertising-disclosure/"
});

export default function AdvertisingDisclosurePage() {
  return (
    <LegalPage
      title="Advertising Disclosure"
      lead="How RentX pays for itself, and what that does and does not mean for what you read."
      lastUpdated={LEGAL_UPDATED}
    >
      <LegalSection title="How RentX makes money">
        <p>
          RentX&apos;s only income is display advertising from Google AdSense. Google chooses which ads appear, based on
          the page and, where you have allowed it, your browsing. RentX does not pick individual advertisers, and an ad
          is not an endorsement.
        </p>
        <p>Ads are placed between sections of content, never inside tables or disguised as links, and are clearly separate from the page itself.</p>
      </LegalSection>

      <LegalSection title="What RentX does not do">
        <ul className="list-disc space-y-1 pl-5">
          <li>No paid listings: no business can pay to appear, rank higher or be recommended.</li>
          <li>No referral fees: RentX does not pass your details to agents, brokers, lenders or movers, and earns nothing from them.</li>
          <li>No affiliate links: links to other websites never earn RentX a commission.</li>
          <li>No sponsored articles: every article is written independently and is not paid for by anyone.</li>
        </ul>
        <p>If this ever changes, this page will be updated first and the affected content will be labelled.</p>
      </LegalSection>

      <LegalSection title="How &ldquo;Get local help&rdquo; works">
        <p>
          The <Link className="text-link" href="/find-a-pro">Get local help</Link> page and the help panel on city pages
          point you to three free, independent resources: a Google Maps search for real estate agents in that city (the
          results come from Google, not RentX), the official license lookup run by each state, and HUD-approved housing
          counselors. If you send the help form, your message comes to RentX by email only. We reply with pointers to
          official resources and do not share your details with anyone.
        </p>
      </LegalSection>

      <LegalSection title="Editorial independence">
        <p>
          Advertisers never see content before publication and have no say in topics, rankings or conclusions. Our{" "}
          <Link className="text-link" href="/editorial-policy">Editorial Policy</Link> explains how articles are
          researched and corrected. How ad cookies work, and how to opt out, is covered in the{" "}
          <Link className="text-link" href="/privacy-policy">Privacy Policy</Link> and{" "}
          <Link className="text-link" href="/cookie-policy">Cookie Policy</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
