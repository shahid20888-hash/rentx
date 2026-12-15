import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { LEGAL_UPDATED, LegalPage, LegalSection, SUPPORT_EMAIL } from "@/components/LegalPage";

export const metadata: Metadata = buildMetadata({
  title: "DMCA and Copyright Policy",
  description: "How to report content or a photo on RentX that you believe infringes your copyright, what a notice must include, and how counter-notices work.",
  path: "/dmca/"
});

export default function DmcaPage() {
  return (
    <>
      <NoAds />
    <LegalPage
      title="DMCA and Copyright Policy"
      lead="RentX respects copyright. Every photo is used under a license that allows reuse and is credited. If you believe something here infringes your rights, tell us and we will act quickly."
      lastUpdated={LEGAL_UPDATED}
    >
      <LegalSection title="Before you write">
        <p>
          Most photos on RentX come from Wikimedia Commons under public domain, CC0, CC BY or CC BY-SA licenses. The{" "}
          <Link className="text-link" href="/image-credits">Image Credits</Link> page lists each photo&apos;s author,
          source, license and the changes we made. If a credit is wrong or incomplete, we will fix it as soon as you let us
          know.
        </p>
      </LegalSection>

      <LegalSection title="How to send a notice">
        <p>
          Email <a className="text-link" href={`mailto:${SUPPORT_EMAIL}?subject=Copyright%20notice`}>{SUPPORT_EMAIL}</a>{" "}
          with the subject &ldquo;Copyright notice&rdquo; and include:
        </p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Your full name, address, telephone number and email address.</li>
          <li>The copyrighted work you believe is infringed (a link or description).</li>
          <li>The exact address (URL) of the page on RentX and, for images, which image.</li>
          <li>A statement that you have a good-faith belief that the use is not authorized by the owner, its agent or the law.</li>
          <li>A statement that the information in your notice is accurate and, under penalty of perjury, that you are the owner or authorized to act for the owner.</li>
          <li>Your physical or electronic signature.</li>
        </ol>
      </LegalSection>

      <LegalSection title="What happens next">
        <p>
          We acknowledge complete notices within five business days. If the notice is valid, we remove or disable access to
          the material and, where we can, tell the person who supplied it. Incomplete notices may delay action, and we may
          ask for more information.
        </p>
      </LegalSection>

      <LegalSection title="Counter-notices">
        <p>
          If material you provided was removed and you believe that was a mistake or that you have the right to use it,
          you can send a counter-notice to the same address with your contact details, the removed material and its former
          location, a statement under penalty of perjury that you believe it was removed by mistake, and your consent to
          the jurisdiction of the appropriate court. We may restore the material unless the original complainant tells us
          they have started legal action.
        </p>
      </LegalSection>

      <LegalSection title="Misuse">
        <p>
          Knowingly false notices or counter-notices can make the sender liable for damages. Use of the site is also
          governed by our <Link className="text-link" href="/terms">Terms and Conditions</Link>.
        </p>
      </LegalSection>
    </LegalPage>
    </>
  );
}
