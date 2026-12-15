import Link from "next/link";
import type { Route } from "next";

export type NextLink = { href: string; label: string; note: string };

/** "Next, compare": three onward links (comparisons and the state page) at the end of a page. */
export function NextCompare({ links, title = "Next, compare" }: { links: NextLink[]; title?: string }) {
  if (links.length === 0) return null;
  return (
    <nav aria-labelledby="next-compare-heading">
      <h2 id="next-compare-heading" className="section-title">
        {title}
      </h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href as Route}
              className="flex h-full flex-col rounded-xl border border-line bg-white p-4 no-underline transition-colors hover:border-sign"
            >
              <span className="font-semibold text-ink">{l.label} →</span>
              <span className="mt-1 text-sm text-muted">{l.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
