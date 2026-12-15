import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { Container } from "./Container";
import { PrivacySettingsLink } from "./PrivacySettingsLink";

const LEGAL_TITLE = "Legal";

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/cities", label: "City explorer" },
      { href: "/states", label: "State explorer" },
      { href: "/compare", label: "Compare cities" },
      { href: "/find-a-pro", label: "Get local help" }
    ]
  },
  {
    title: "Learn",
    links: [
      { href: "/insights", label: "Insights" },
      { href: "/guides", label: "Moving guides" },
      { href: "/insights/renters-insurance-by-state", label: "Renters insurance by state" },
      { href: "/methodology", label: "Methodology and sources" },
      { href: "/editorial-policy", label: "Editorial policy" },
      { href: "/about", label: "About RentX" },
      { href: "/author/shahid-saleem", label: "About the author" },
      { href: "/contact", label: "Contact us" }
    ]
  },
  {
    title: LEGAL_TITLE,
    links: [
      { href: "/privacy-policy", label: "Privacy policy" },
      { href: "/terms", label: "Terms and conditions" },
      { href: "/disclaimer", label: "Disclaimer" },
      { href: "/cookie-policy", label: "Cookie policy" },
      { href: "/advertising-disclosure", label: "Advertising disclosure" },
      { href: "/dmca", label: "DMCA" },
      { href: "/image-credits", label: "Image credits" },
      { href: "/accessibility", label: "Accessibility" }
    ]
  }
] as const;

function SocialIcon({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-white/40 hover:text-white"
    >
      {children}
    </a>
  );
}

type FooterProps = { strip?: { href: string; label: string; thumb: string | null }[] };

export function Footer({ strip = [] }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-24 bg-ink text-white/75">
      {strip.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-6" aria-label="Popular cities">
          {strip.map((s) => (
            <Link key={s.href} href={s.href as Route} className="group relative block aspect-[4/3] overflow-hidden no-underline">
              {s.thumb && (
                // eslint-disable-next-line @next/next/no-img-element -- pre-sized thumbnail
                <img src={s.thumb} alt="" width={400} height={300} loading="lazy" className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
              )}
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
              <span className="absolute bottom-2 left-3 text-sm font-semibold text-white">{s.label}</span>
            </Link>
          ))}
        </div>
      )}
      <Container className="py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm space-y-4">
            <Link href="/" className="flex items-center gap-2.5 no-underline">
              <Image src="/logo-rentx.png" alt="" width={36} height={36} className="rounded-xl" />
              <span className="font-display text-2xl font-semibold tracking-tight text-white">RentX</span>
            </Link>
            <p className="text-[15px] leading-relaxed">
              An independent guide to what it costs to live across the United States. Compare cities and
              states, then plan your move with numbers you can check.
            </p>
            <p className="text-[15px]">
              <a href="mailto:support@rentx.us" className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                support@rentx.us
              </a>
            </p>
            <div className="flex gap-2 pt-1">
              <SocialIcon href="https://www.facebook.com/profile.php?id=61586119617473" label="RentX on Facebook">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M14 8h2V5h-2c-2.2 0-4 1.8-4 4v2H8v3h2v5h3v-5h2.2l.8-3H13V9c0-.6.4-1 1-1z" />
                </svg>
              </SocialIcon>
              <SocialIcon href="https://www.linkedin.com/company/rentx-us/" label="RentX on LinkedIn">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M6.9 8.5H3.8V20h3.1V8.5zM5.3 3A1.8 1.8 0 1 0 5.3 6.6 1.8 1.8 0 0 0 5.3 3zM20.2 13.2c0-3.1-1.7-4.9-4.4-4.9-2 0-2.9 1.1-3.4 1.9v-1.7H9.3V20h3.1v-6c0-1.6.3-3.1 2.2-3.1s1.9 1.8 1.9 3.2v5.9h3.1v-6.8z" />
                </svg>
              </SocialIcon>
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="mb-4 text-[13px] font-bold uppercase tracking-[0.14em] text-white/60">{column.title}</h2>
              <ul className="space-y-2.5 text-[15px]">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-block py-0.5 no-underline transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
                {column.title === LEGAL_TITLE && (
                  <li>
                    <PrivacySettingsLink className="inline-block py-0.5 no-underline transition hover:text-white" />
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {currentYear} RentX. All rights reserved.</p>
          <p className="max-w-xl sm:text-right">
            Figures are estimates for planning, not financial advice. Read our{" "}
            <Link href="/disclaimer" className="text-white underline decoration-white/30 underline-offset-4">
              disclaimer
            </Link>
            .
          </p>
        </div>
      </Container>
    </footer>
  );
}
