"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Container } from "./Container";

const navItems = [
  { href: "/cities", label: "Cities" },
  { href: "/states", label: "States" },
  { href: "/compare", label: "Compare" },
  { href: "/insights", label: "Insights" },
  { href: "/guides", label: "Guides" }
] as const;

const mobileItems = [...navItems, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" }] as const;

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <Container className="flex h-16 items-center justify-between gap-6 sm:h-[72px]">
        <Link href="/" className="flex items-center gap-2.5 no-underline" aria-label="RentX home">
          <Image
            src="/logo-rentx.png"
            alt=""
            width={40}
            height={40}
            priority
            className="h-9 w-9 rounded-lg sm:h-10 sm:w-10"
          />
          <span className="font-display text-xl font-extrabold tracking-tight text-ink">RentX</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`relative rounded-md px-3.5 py-2 text-[15px] font-semibold no-underline transition ${
                isActive(item.href) ? "text-sign" : "text-ink/75 hover:text-ink"
              }`}
            >
              {item.label}
              {isActive(item.href) && (
                <span aria-hidden="true" className="absolute inset-x-3.5 -bottom-[13px] h-[3px] rounded-full bg-sign sm:-bottom-[17px]" />
              )}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <Link
            href="/find-a-pro"
            className="inline-flex min-h-10 items-center rounded-lg bg-sign px-4 text-[15px] font-semibold text-white no-underline transition hover:bg-sign-deep hover:text-white"
          >
            Get local help
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink md:hidden"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            {mobileMenuOpen ? (
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </Container>

      {mobileMenuOpen && (
        <nav id="mobile-nav" aria-label="Mobile primary" className="border-t border-line bg-white md:hidden">
          <Container className="flex flex-col py-3">
            {mobileItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-md px-2 py-3 text-base font-semibold no-underline ${
                  isActive(item.href) ? "text-sign" : "text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/find-a-pro"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg bg-sign px-4 font-semibold text-white no-underline"
            >
              Get local help
            </Link>
          </Container>
        </nav>
      )}
    </header>
  );
}
