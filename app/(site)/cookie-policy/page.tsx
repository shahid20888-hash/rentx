import type { Metadata } from "next";
import Link from "next/link";
import { BubbleCard } from "@/components/BubbleCard";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Cookie Policy",
  description: "Learn what cookies are, why RentX uses them, and how to control them.",
  path: "/cookie-policy/"
});

export default function CookiePolicyPage() {
  const lastUpdated = "April 27, 2026";

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Cookie Policy</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          This Cookie Policy explains how RentX and trusted third-party services use cookies and similar technologies to provide, secure, and improve the website.
        </p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">What Cookies Are</h2>
          <p>
            Cookies are small text files stored in your browser. They help websites remember settings, maintain performance, and understand how pages are used.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">How We Use Cookies</h2>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Essential cookies</h3>
          <p>Used for core site functions, security, and stability.</p>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Analytics cookies</h3>
          <p>Used to understand visitor behavior so we can improve readability, navigation, and page performance.</p>
          <h3 className="pt-2 font-display text-base font-bold text-ink">Advertising cookies</h3>
          <p>May be used by ad partners to deliver relevant ads and frequency controls, subject to their own privacy policies.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Managing Cookie Preferences</h2>
          <p>
            You can block, clear, or limit cookies through your browser settings. Restricting cookies may affect some site functionality.
          </p>
          <p>
            For additional privacy rights, review our{" "}
            <Link className="text-link" href="/privacy-policy">Privacy Policy</Link>.
          </p>
        </section>
      </BubbleCard>
    </div>
  );
}
