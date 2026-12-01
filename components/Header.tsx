"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Container } from "./Container";
import { SearchOverlay } from "./interactive/SearchOverlay";

const navItems = [
  { href: "/cities", label: "Cities" },
  { href: "/states", label: "States" },
  { href: "/compare", label: "Compare" },
  { href: "/insights", label: "Insights" },
  { href: "/guides", label: "Guides" }
] as const;

const moreItems = [
  { href: "/about", label: "About" },
  { href: "/methodology", label: "Methodology" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy" }
] as const;

type HeaderProps = {
  shortcuts: { href: string; label: string; thumb: string | null }[];
};

/**
 * Fixed header. Transparent with white text while it sits over a dark photo hero (any page that
 * renders an element with id="photo-hero"), solid white with a blur once scrolled or elsewhere.
 */
export function Header({ shortcuts }: HeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [overHero, setOverHero] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const check = () => setOverHero(Boolean(document.getElementById("photo-hero")));
    check();
    const raf = requestAnimationFrame(check);
    setMenuOpen(false);
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const clear = overHero && !scrolled && !menuOpen;
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`) || (href === "/cities" && pathname.startsWith("/city/")) || (href === "/states" && pathname.startsWith("/state/"));
  const linkTone = clear ? "text-white/90 hover:text-white" : "text-ink/75 hover:text-ink";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          clear ? "bg-gradient-to-b from-ink/45 to-transparent" : "border-b border-line/80 bg-white/85 shadow-[0_1px_0_rgb(11_18_32/0.02)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/75"
        }`}
      >
        <Container className="flex h-16 items-center justify-between gap-4 sm:h-[72px]">
          <Link href="/" className="flex items-center gap-2.5 no-underline" aria-label="RentX home">
            <Image src="/logo-rentx.png" alt="" width={40} height={40} priority className="h-9 w-9 rounded-xl sm:h-10 sm:w-10" />
            <span className={`font-display text-[1.35rem] font-semibold tracking-tight ${clear ? "text-white" : "text-ink"}`}>RentX</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`relative rounded-full px-4 py-2 text-[15px] font-semibold no-underline transition ${isActive(item.href) ? (clear ? "bg-white/15 text-white" : "bg-brand-soft text-brand-dark") : linkTone}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search cities and states"
              className={`press flex h-11 w-11 items-center justify-center rounded-full transition ${clear ? "text-white hover:bg-white/15" : "text-ink hover:bg-mist"}`}
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <Link
              href="/find-a-pro"
              className={`press hidden min-h-11 items-center rounded-full px-5 text-[15px] font-semibold no-underline transition sm:inline-flex ${
                clear ? "bg-white text-ink hover:bg-white/90 hover:text-ink" : "bg-brand text-white hover:bg-brand-dark hover:text-white"
              }`}
            >
              Get local help
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className={`press flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${clear ? "text-white hover:bg-white/15" : "text-ink hover:bg-mist"}`}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
            >
              <svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                {menuOpen ? (
                  <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </Container>
      </header>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="animate-fade-in fixed inset-0 z-40 overflow-y-auto bg-white pt-20 lg:hidden">
          <Container className="pb-10">
            <ul className="divide-y divide-line">
              {[...navItems, ...moreItems].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-14 items-center justify-between font-display text-[1.6rem] font-semibold no-underline ${isActive(item.href) ? "text-brand" : "text-ink"}`}
                  >
                    {item.label}
                    <span aria-hidden="true" className="text-muted">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/find-a-pro"
              onClick={() => setMenuOpen(false)}
              className="press mt-6 flex min-h-12 items-center justify-center rounded-full bg-brand text-[16px] font-semibold text-white no-underline"
            >
              Get local help
            </Link>
            <p className="mt-8 text-sm font-semibold uppercase tracking-wider text-muted">Popular cities</p>
            <ul className="mt-3 grid grid-cols-2 gap-3">
              {shortcuts.map((s) => (
                <li key={s.href}>
                  <Link href={s.href as Route} onClick={() => setMenuOpen(false)} className="photo-card relative flex aspect-[4/3] items-end overflow-hidden no-underline">
                    {s.thumb && (
                      // eslint-disable-next-line @next/next/no-img-element -- pre-sized thumbnail
                      <img src={s.thumb} alt="" width={400} height={300} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    )}
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
                    <span className="relative p-3 font-semibold text-white">{s.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </nav>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
