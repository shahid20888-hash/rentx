import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { LEGAL_UPDATED, LegalPage, LegalSection, SUPPORT_EMAIL } from "@/components/LegalPage";
import { PrivacySettingsLink } from "@/components/PrivacySettingsLink";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "What RentX collects, how Google AdSense and Analytics use cookies, how long we keep data, and your rights under GDPR, UK GDPR and US state laws.",
  path: "/privacy-policy/"
});

const ext = { target: "_blank", rel: "noopener noreferrer", className: "text-link" } as const;

export default function PrivacyPolicyPage() {
  return (
    <>
      <NoAds />
    <LegalPage
      title="Privacy Policy"
      lead="This policy explains what information RentX collects when you visit rentx.us, why, who else receives it, how long it is kept and how you can control it."
      lastUpdated={LEGAL_UPDATED}
    >
      <LegalSection title="Who we are">
        <p>
          RentX (rentx.us) is an independent website that compares the cost of living in US cities and states using
          public federal statistics. It is run by Shahid Saleem, who is responsible for the processing described here.
          Contact: <a className="text-link" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </LegalSection>

      <LegalSection title="Information we collect">
        <h3 className="pt-1 font-display text-base font-bold text-ink">What you send us</h3>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Contact form:</strong> your name, email address, subject and message.
          </li>
          <li>
            <strong>&ldquo;Get local help&rdquo; form:</strong> your name, email address, optional phone number, the city
            and state you are interested in, what you need help with and your message.
          </li>
          <li>
            <strong>Email:</strong> anything you write to {SUPPORT_EMAIL}.
          </li>
        </ul>
        <p>Both forms are optional. Please do not send financial account numbers, ID numbers or other sensitive data.</p>
        <h3 className="pt-1 font-display text-base font-bold text-ink">Collected automatically</h3>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Server and security logs:</strong> the site is served by Cloudflare, which processes your IP address,
            browser type, the page requested and the time of the request to deliver the page and block abuse.
          </li>
          <li>
            <strong>Analytics:</strong> Google Analytics 4 records pages viewed, approximate location (country or city,
            derived from your IP address), device and browser type, and how you arrived. Where consent is required it
            only runs after you agree.
          </li>
          <li>
            <strong>Advertising:</strong> Google AdSense and its partners use cookies and similar identifiers to show and
            measure ads, as described below.
          </li>
        </ul>
        <p>RentX has no user accounts and does not ask for passwords or payment details.</p>
      </LegalSection>

      <LegalSection title="How we use information and our legal bases">
        <ul className="list-disc space-y-1 pl-5">
          <li>To answer your message or request (legitimate interest in replying, or steps you asked us to take).</li>
          <li>To run, secure and fix the site, using logs (legitimate interest in a working, safe website).</li>
          <li>To understand which pages are useful, using analytics (consent where the law requires it).</li>
          <li>To show ads that pay for the site (consent for personalized ads where the law requires it).</li>
        </ul>
        <p>We do not sell personal information, and we do not pass form submissions to agents, brokers or any other business.</p>
      </LegalSection>

      <LegalSection title="Google AdSense and advertising cookies">
        <p>
          RentX shows ads through Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on
          a user&apos;s prior visits to this website or other websites. Google&apos;s use of advertising cookies enables it
          and its partners to serve ads to our users based on their visits to this site and/or other sites on the
          Internet.
        </p>
        <p>
          You may opt out of personalized advertising by visiting{" "}
          <a href="https://adssettings.google.com/" {...ext}>
            Google Ads Settings
          </a>
          . You can also opt out of some third-party vendors&apos; use of cookies for personalized advertising at{" "}
          <a href="https://www.aboutads.info/choices/" {...ext}>
            www.aboutads.info
          </a>
          . Google explains how it uses data from sites that show its ads in{" "}
          <a href="https://policies.google.com/technologies/partner-sites" {...ext}>
            How Google uses information from sites or apps that use our services
          </a>
          .
        </p>
        <p>
          The cookies and scripts involved are listed in our <Link className="text-link" href="/cookie-policy">Cookie Policy</Link>.
        </p>
      </LegalSection>

      <LegalSection title="Consent and your privacy settings">
        <p>
          Visitors in the European Economic Area, the United Kingdom and Switzerland see a Google-certified consent
          message before advertising or analytics cookies are used; until you choose, Google Consent Mode keeps them off.
          Visitors in US states with privacy laws may see a message that lets them opt out of the sale or sharing of
          personal information for targeted advertising.
        </p>
        <p>
          You can change your choice at any time: <PrivacySettingsLink className="text-link" />. You can also block or
          delete cookies in your browser settings.
        </p>
      </LegalSection>

      <LegalSection title="Maps and links to other websites">
        <p>
          City pages embed a map from OpenStreetMap, which loads from openstreetmap.org and receives your IP address
          when the map is shown. Buttons that look for real estate agents open Google Maps in a new tab, and license
          lookups open official state government websites. Those services have their own privacy policies; RentX does not
          receive what you do there.
        </p>
      </LegalSection>

      <LegalSection title="Who receives data (processors)">
        <ul className="list-disc space-y-1 pl-5">
          <li>Cloudflare, Inc. (hosting, content delivery and security)</li>
          <li>Resend (delivers form submissions to our inbox by email)</li>
          <li>Google LLC (AdSense advertising, Analytics and the consent message)</li>
          <li>OpenStreetMap Foundation (map tiles on city pages)</li>
        </ul>
        <p>
          These providers may process data in the United States and other countries. Where EU or UK data is transferred,
          they rely on safeguards such as the EU Standard Contractual Clauses or the EU-U.S. Data Privacy Framework.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep data">
        <ul className="list-disc space-y-1 pl-5">
          <li>Form submissions and emails: up to 24 months after our last exchange, then deleted, unless you ask us to delete them sooner.</li>
          <li>Google Analytics data: no longer than 14 months, the longest retention Google Analytics allows for event-level data.</li>
          <li>Cloudflare logs and advertising cookies: kept for the periods set by Cloudflare and Google in their own policies.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Your rights (EEA, UK and Switzerland)">
        <p>
          Under the GDPR and UK GDPR you can ask to access, correct or delete your personal data, to restrict or object to
          its processing, and to receive a copy in a portable format. Where we rely on consent you can withdraw it at any
          time, without affecting earlier processing. You may also complain to your local data protection authority (in
          the UK, the Information Commissioner&apos;s Office).
        </p>
      </LegalSection>

      <LegalSection title="Your rights (US states, including California)">
        <p>
          Residents of California (CCPA as amended by the CPRA) and other states with comprehensive privacy laws can ask
          to know what personal information we hold, to correct or delete it, and to opt out of the sale or sharing of
          personal information for cross-context behavioral advertising. RentX does not sell personal information for
          money; ad cookies set by Google may count as &ldquo;sharing&rdquo; under California law, and you can opt out
          through the privacy settings above or Google Ads Settings. We will not treat you differently for using any of these rights.
        </p>
      </LegalSection>

      <LegalSection title="How to make a request">
        <p>
          Email <a className="text-link" href={`mailto:${SUPPORT_EMAIL}?subject=Privacy%20request`}>{SUPPORT_EMAIL}</a> with
          the subject &ldquo;Privacy request&rdquo;. We may ask you to confirm the email address you used so we do not
          disclose data to someone else, and we reply within 30 days (45 days where a US state law allows).
        </p>
      </LegalSection>

      <LegalSection title="Children's privacy">
        <p>
          RentX is written for adults planning a move and is not directed to children under 13. We do not knowingly
          collect personal information from children under 13 (or under 16 in the EEA and UK). If you believe a child has
          sent us information, email us and we will delete it.
        </p>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <p>
          When our practices change we update this page and the date at the top. Related pages:{" "}
          <Link className="text-link" href="/cookie-policy">Cookie Policy</Link>,{" "}
          <Link className="text-link" href="/terms">Terms and Conditions</Link> and{" "}
          <Link className="text-link" href="/advertising-disclosure">Advertising Disclosure</Link>.
        </p>
      </LegalSection>
    </LegalPage>
    </>
  );
}
