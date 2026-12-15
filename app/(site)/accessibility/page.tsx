import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { LEGAL_UPDATED, LegalPage, LegalSection, SUPPORT_EMAIL } from "@/components/LegalPage";

export const metadata: Metadata = buildMetadata({
  title: "Accessibility Statement",
  description: "What RentX does to be usable with keyboards, screen readers and zoom, the parts we know are not perfect yet, and how to report a problem.",
  path: "/accessibility/"
});

export default function AccessibilityPage() {
  return (
    <>
      <NoAds />
    <LegalPage
      title="Accessibility Statement"
      lead="RentX should be usable by everyone planning a move. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA."
      lastUpdated={LEGAL_UPDATED}
    >
      <LegalSection title="What we do">
        <ul className="list-disc space-y-1 pl-5">
          <li>Pages use real headings, landmarks and tables with header cells, so screen readers can move around them.</li>
          <li>Every control works with a keyboard and shows a visible focus outline; pop-ups close with Escape.</li>
          <li>Text and controls meet contrast guidelines, and buttons are at least 44 pixels high on touch screens.</li>
          <li>Photos that carry meaning have descriptions; decorative ones are hidden from screen readers.</li>
          <li>Charts are paired with tables or text that give the same numbers.</li>
          <li>Motion and page-transition effects are switched off when your device asks for reduced motion.</li>
          <li>The layout works when zoomed to 200% and on screens from 360 pixels wide.</li>
        </ul>
      </LegalSection>

      <LegalSection title="How we check">
        <p>
          We test pages with automated tools (Lighthouse accessibility audits) and by hand with a keyboard and at several
          screen sizes whenever the design changes.
        </p>
      </LegalSection>

      <LegalSection title="Known limitations">
        <ul className="list-disc space-y-1 pl-5">
          <li>Ads are supplied by Google AdSense and may not meet the same standard as the rest of the page.</li>
          <li>The embedded OpenStreetMap map on city pages is hard to use with a screen reader; the same information (the city&apos;s location and links) is available as text beside it.</li>
          <li>Some linked government websites are outside our control and may not be accessible.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Report a problem">
        <p>
          If something on RentX is hard to use, email{" "}
          <a className="text-link" href={`mailto:${SUPPORT_EMAIL}?subject=Accessibility`}>{SUPPORT_EMAIL}</a> with the page
          address and what happened, or use the <Link className="text-link" href="/contact">contact form</Link>. We will
          reply and, where we can, fix it or send you the information in another format.
        </p>
      </LegalSection>
    </LegalPage>
    </>
  );
}
