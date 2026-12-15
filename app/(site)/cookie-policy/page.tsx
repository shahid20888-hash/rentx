import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { LEGAL_UPDATED, LegalPage, LegalSection } from "@/components/LegalPage";
import { PrivacySettingsLink } from "@/components/PrivacySettingsLink";

export const metadata: Metadata = buildMetadata({
  title: "Cookie Policy",
  description: "The cookies and scripts RentX uses (Google AdSense, Google Analytics, the consent message, Cloudflare) and how to change your consent.",
  path: "/cookie-policy/"
});

const ext = { target: "_blank", rel: "noopener noreferrer", className: "text-link" } as const;

const COOKIES: { name: string; set: string; purpose: string; kind: string }[] = [
  { name: "FCCDCF, FCNEC", set: "Google (consent message)", purpose: "Stores your consent choices so the message is not shown on every page.", kind: "Necessary" },
  { name: "__cf_bm and similar", set: "Cloudflare", purpose: "Security: helps tell people from automated traffic. Only set when Cloudflare's protection needs it.", kind: "Necessary" },
  { name: "_ga, _ga_<ID>", set: "Google Analytics 4", purpose: "Counts visits and pages viewed and tells returning browsers apart.", kind: "Analytics" },
  { name: "__gads, __gpi, __eoi", set: "Google AdSense", purpose: "Ad delivery and measurement on rentx.us, frequency capping and fraud prevention.", kind: "Advertising" },
  { name: "IDE, test_cookie, NID and others", set: "Google (doubleclick.net, google.com)", purpose: "Personalized advertising based on visits to this and other sites, and ad measurement.", kind: "Advertising" }
];

export default function CookiePolicyPage() {
  return (
    <>
      <NoAds />
    <LegalPage
      title="Cookie Policy"
      lead="Cookies are small files a website stores in your browser. This page lists the cookies and scripts used on rentx.us, who sets them and how to change your choice."
      lastUpdated={LEGAL_UPDATED}
    >
      <LegalSection title="Scripts that load on RentX">
        <ul className="list-disc space-y-1 pl-5">
          <li>Google AdSense (pagead2.googlesyndication.com), which shows ads and the Google consent message.</li>
          <li>Google Analytics 4 (googletagmanager.com), loaded after your first interaction with the page.</li>
          <li>OpenStreetMap map tiles on city pages. OpenStreetMap does not set advertising cookies.</li>
        </ul>
        <p>RentX itself does not set any cookies: the site has no log-in, basket or saved preferences.</p>
      </LegalSection>

      <LegalSection title="Cookies used">
        <div className="not-prose overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[15px]">
            <thead className="border-b-2 border-ink text-sm">
              <tr>
                <th scope="col" className="py-2 pr-3 font-semibold">Cookie</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Set by</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Purpose</th>
                <th scope="col" className="py-2 font-semibold">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line align-top">
              {COOKIES.map((c) => (
                <tr key={c.name}>
                  <td className="py-2 pr-3 font-mono text-[13px]">{c.name}</td>
                  <td className="py-2 pr-3">{c.set}</td>
                  <td className="py-2 pr-3">{c.purpose}</td>
                  <td className="py-2">{c.kind}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Google may change the names and lifetimes of its cookies. Its current list is in{" "}
          <a href="https://policies.google.com/technologies/cookies" {...ext}>
            How Google uses cookies
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Consent">
        <p>
          In the European Economic Area, the United Kingdom and Switzerland, a Google-certified consent message asks for
          your choice before analytics or advertising cookies are used. Until you choose, Google Consent Mode keeps ad and
          analytics storage switched off. If you refuse, Google may still show non-personalized ads, which use cookies
          only for frequency capping, aggregated reporting and fraud prevention where the law allows.
        </p>
      </LegalSection>

      <div id="manage" className="scroll-mt-28">
        <LegalSection title="How to change your choice">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Reopen the consent message: <PrivacySettingsLink className="text-link" />. The link also appears in the
              footer of every page.
            </li>
            <li>
              Turn off personalized Google ads:{" "}
              <a href="https://adssettings.google.com/" {...ext}>
                Google Ads Settings
              </a>{" "}
              or{" "}
              <a href="https://www.aboutads.info/choices/" {...ext}>
                aboutads.info
              </a>
              .
            </li>
            <li>
              Block Google Analytics in any website:{" "}
              <a href="https://tools.google.com/dlpage/gaoptout" {...ext}>
                Google Analytics opt-out add-on
              </a>
              .
            </li>
            <li>Block or delete cookies in your browser settings. The site works without cookies.</li>
          </ul>
        </LegalSection>
      </div>

      <LegalSection title="More information">
        <p>
          Our <Link className="text-link" href="/privacy-policy">Privacy Policy</Link> explains what data is collected,
          how long it is kept and your rights.
        </p>
      </LegalSection>
    </LegalPage>
    </>
  );
}
