import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How RentX handles basic usage data and respects your privacy.",
  path: "/privacy-policy/"
});

export default function PrivacyPolicyPage() {
  const lastUpdated = "December 1, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Privacy Policy</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          This Privacy Policy explains how RentX collects, uses, stores, and protects information when you browse our site, submit forms, or interact with our tools and content.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Information We Collect</h2>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Usage data</h3>
          <p>
            We may collect technical information such as browser type, device details, referring pages, and approximate location data derived from IP addresses to improve reliability and analytics.
          </p>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Information you provide</h3>
          <p>
            If you contact us or submit a request, we may collect your name, email address, and message details so we can respond and provide support.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">How We Use Information</h2>
          <p>
            We use collected information to operate the website, improve content quality, detect abuse, answer inquiries, and measure which pages are most useful to readers.
          </p>
          <p>
            We do not sell personal information. We only share limited data with service providers that help us host the site, analyze traffic, or prevent fraud.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Advertising, Cookies, and Consent</h2>
          <p>
            RentX may use advertising and analytics technologies, including cookies, to support free access to our content. You can manage cookies through browser settings at any time.
          </p>
          <p>
            RentX shows ads through Google AdSense. Third-party vendors, including Google, use cookies to serve ads
            based on your prior visits to this website or other websites. Google&apos;s use of advertising cookies enables
            it and its partners to serve ads to you based on your visits to RentX and other sites on the Internet.
          </p>
          <p>
            You can opt out of personalized advertising by visiting Google&apos;s{" "}
            <a className="text-link" href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
              Ads Settings
            </a>
            , and you can opt out of some third-party vendors&apos; use of cookies for personalized advertising at{" "}
            <a className="text-link" href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
              aboutads.info
            </a>
            . Google explains how it uses information from sites that use its services in{" "}
            <a className="text-link" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
              How Google uses information from sites or apps that use our services
            </a>
            .
          </p>
          <p>
            Visitors in the European Economic Area, the United Kingdom and Switzerland are asked for consent through a
            Google-certified consent message before advertising or analytics cookies are used. You can change your choice
            at any time through the privacy and cookie settings link that message provides.
          </p>
          <p>
            For cookie details, review our <Link className="text-link" href="/cookie-policy">Cookie Policy</Link>. For ad and content standards, see our{" "}
            <Link className="text-link" href="/editorial-policy">Editorial Policy</Link>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Maps and Links to Other Sites</h2>
          <p>
            City pages show a map from OpenStreetMap, which loads from openstreetmap.org when you view the page. Buttons that show nearby real estate agents open Google Maps, and license lookups open official state government websites. Those sites have their own privacy policies; RentX does not receive what you do there.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Your Rights and Contact</h2>
          <p>
            You may request access, correction, or deletion of personal information we hold about you by emailing{" "}
            <a className="text-link" href="mailto:support@rentx.us">support@rentx.us</a>.
          </p>
          <p>
            This policy may be updated when our practices change. Material updates will be reflected on this page.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
