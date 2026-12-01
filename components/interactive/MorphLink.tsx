"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> } };

let resolveNavigation: (() => void) | null = null;

/** Mounted once in the layout: tells a pending view transition that the new page has rendered. */
export function NavigationListener() {
  const pathname = usePathname();
  useEffect(() => {
    if (resolveNavigation) {
      const r = resolveNavigation;
      resolveNavigation = null;
      // Wait one frame so the new hero image is in the DOM before the transition snapshots it.
      requestAnimationFrame(() => r());
    }
  }, [pathname]);
  return null;
}

type MorphLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string; children: ReactNode };

/**
 * Link whose photo "grows" into the next page's hero using the View Transitions API.
 * The clicked link's first <img> gets view-transition-name "hero-photo"; the destination hero
 * carries the same name. Browsers without the API (or with reduced motion) navigate normally.
 */
export function MorphLink({ href, children, onClick, ...rest }: MorphLinkProps) {
  const router = useRouter();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const doc = document as ViewTransitionDoc;
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const img = e.currentTarget.querySelector("img") ?? e.currentTarget.parentElement?.querySelector("img");
    if (img) img.style.viewTransitionName = "hero-photo";
    doc.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          resolveNavigation = resolve;
          router.push(href as Route);
          // Safety net if the route takes long to render.
          setTimeout(() => {
            if (resolveNavigation === resolve) {
              resolveNavigation = null;
              resolve();
            }
          }, 1500);
        })
    );
  }

  return (
    <Link href={href as Route} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
