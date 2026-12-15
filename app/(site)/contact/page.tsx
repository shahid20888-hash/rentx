import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { getPhoto } from "@/lib/photos";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = buildMetadata({
  title: "Contact RentX",
  description:
    "Contact RentX for support, data corrections, privacy requests or partnerships. We reply to every genuine message within two to three business days.",
  path: "/contact/"
});

const EMAIL = "support@rentx.us";

const reasons = [
  {
    title: "General questions",
    text: "Help using the site, the cost index or the comparison tools.",
    subject: "Question about RentX"
  },
  {
    title: "Report a data error",
    text: "Spotted a number that looks wrong? Tell us the page and what you expected to see.",
    subject: "Data correction"
  },
  {
    title: "Privacy requests",
    text: "Ask to see, correct or delete personal information you have sent us.",
    subject: "Privacy request"
  },
  {
    title: "Partnerships and advertising",
    text: "Real estate professionals, data providers and advertisers.",
    subject: "Partnership enquiry"
  }
];

export default function ContactPage() {
  return (
    <>
      <NoAds />
    <div className="space-y-14">
      <PageHero
        photo={getPhoto("page-contact")}
        size="compact"
        eyebrow="Last updated: December 1, 2026"
        title="Contact RentX"
        lead={
          <>
            A real person reads every message. We aim to reply within two to three business days. Email us at{" "}
            <a className="font-semibold text-white underline decoration-white/50 underline-offset-4" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            .
          </>
        }
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
        <section aria-labelledby="reasons-heading" className="space-y-4">
          <h2 id="reasons-heading" className="section-title">
            What can we help with?
          </h2>
          <ul className="space-y-3">
            {reasons.map((reason) => (
              <li key={reason.title} className="rounded-xl border border-line bg-white p-5">
                <h3 className="font-display text-lg font-bold">{reason.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-ink/75">{reason.text}</p>
                <a
                  className="text-link mt-2 inline-block text-[15px]"
                  href={`mailto:${EMAIL}?subject=${encodeURIComponent(reason.subject)}`}
                >
                  Email about this
                </a>
              </li>
            ))}
          </ul>
          <p className="text-[15px] text-ink/75">
            Before sending a legal or privacy request, you may find the answer in our{" "}
            <Link className="text-link" href="/privacy-policy">
              privacy policy
            </Link>{" "}
            or{" "}
            <Link className="text-link" href="/terms">
              terms
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="form-heading" className="space-y-4">
          <h2 id="form-heading" className="section-title">
            Send a message
          </h2>
          <ContactForm />
        </section>
      </div>
    </div>
    </>
  );
}
