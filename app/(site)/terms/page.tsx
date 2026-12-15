import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { LEGAL_UPDATED, LegalPage, LegalSection, SUPPORT_EMAIL } from "@/components/LegalPage";

export const metadata: Metadata = buildMetadata({
  title: "Terms and Conditions",
  description: "The terms for using RentX: informational use only, no financial or real-estate advice, data limits, image licenses, external links and liability.",
  path: "/terms/"
});

export default function TermsPage() {
  return (
    <>
      <NoAds />
    <LegalPage
      title="Terms and Conditions"
      lead="These terms apply to everyone who uses rentx.us. By using the site you agree to them. If you do not agree, please do not use the site."
      lastUpdated={LEGAL_UPDATED}
    >
      <LegalSection title="Who we are">
        <p>
          RentX (rentx.us) is an independent website run by Shahid Saleem. In these terms &ldquo;RentX&rdquo;,
          &ldquo;we&rdquo; and &ldquo;us&rdquo; mean the site and its operator. Contact:{" "}
          <a className="text-link" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </LegalSection>

      <LegalSection title="Use of the site">
        <ul className="list-disc space-y-1 pl-5">
          <li>You may read, share links to and print pages for personal, non-commercial research.</li>
          <li>
            You may not copy the site or its data in bulk, scrape it in a way that burdens the servers, attempt to break
            into or disrupt it, or use it for anything unlawful.
          </li>
          <li>Messages you send through the forms must be truthful and must not contain spam, abuse or other people&apos;s personal data.</li>
        </ul>
      </LegalSection>

      <LegalSection title="No financial, legal, tax or real-estate advice">
        <p>
          Everything on RentX is general information for research and education. It is not financial, investment,
          legal, tax or real-estate advice, and it is not a recommendation to rent, buy, sell or move. RentX is not a real
          estate broker and does not list, rank, recommend or refer professionals. Talk to a qualified, licensed
          professional before making a decision that matters to you.
        </p>
      </LegalSection>

      <LegalSection title="Accuracy of the data">
        <p>
          Price levels come from the U.S. Bureau of Economic Analysis Regional Price Parities and rents, home values,
          incomes and related figures from Census Bureau American Community Survey 5-year estimates. These are survey and
          model estimates for whole areas, published with a delay of one to two years, and they have margins of error.
          Calculations on RentX (rankings, ratios, salary and budget translations) inherit those limits and exclude taxes
          unless stated. We work to reproduce the official figures correctly, as explained on the{" "}
          <Link className="text-link" href="/methodology">methodology page</Link>, but we do not guarantee that any
          figure is complete, current or right for your situation.
        </p>
      </LegalSection>

      <LegalSection title="Intellectual property and image licenses">
        <p>
          The text, design, code and charts of RentX belong to RentX. The underlying federal statistics are public
          domain works of the US government.
        </p>
        <p>
          Photos are used under their own licenses (public domain, CC0, CC BY or CC BY-SA, mostly from Wikimedia Commons)
          and remain the property of their authors. Each photo is credited on the page and on our{" "}
          <Link className="text-link" href="/image-credits">Image Credits</Link> page with its author, source, license
          and any changes. If you reuse a photo, follow its own license, not these terms.
        </p>
      </LegalSection>

      <LegalSection title="Links to other websites">
        <p>
          RentX links to government agencies, Google Maps, OpenStreetMap and other sites for convenience. We do not
          control them and are not responsible for their content, availability or privacy practices. A link is not an
          endorsement.
        </p>
      </LegalSection>

      <LegalSection title="Advertising">
        <p>
          RentX is paid for by Google AdSense ads. Ads are chosen by Google, not by us, and an ad does not mean we endorse
          the advertiser. See the <Link className="text-link" href="/advertising-disclosure">Advertising Disclosure</Link>.
        </p>
      </LegalSection>

      <LegalSection title="Limitation of liability">
        <p>
          The site is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without warranties of any kind. To
          the fullest extent permitted by law, RentX and its operator are not liable for any loss or damage arising from
          your use of the site, reliance on its content or use of linked websites, including indirect or consequential
          loss. Nothing in these terms limits liability that cannot be limited by law.
        </p>
      </LegalSection>

      <LegalSection title="Governing law">
        <p>
          These terms are governed by the laws of Pakistan, and the courts of Pakistan have jurisdiction over any dispute
          about them. If you live in a country whose consumer laws give you rights that cannot be waived, those rights are
          not affected.
        </p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>
          We may update these terms; the date at the top shows the latest version, and continuing to use the site means
          you accept it. Questions: <a className="text-link" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. See
          also the <Link className="text-link" href="/privacy-policy">Privacy Policy</Link> and{" "}
          <Link className="text-link" href="/disclaimer">Disclaimer</Link>.
        </p>
      </LegalSection>
    </LegalPage>
    </>
  );
}
