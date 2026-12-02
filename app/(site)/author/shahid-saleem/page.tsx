import type { Metadata, Route } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { INSIGHTS } from "@/lib/insights";
import { GUIDES } from "@/lib/guides";
import { formatDateLabel } from "@/lib/date";
import { AUTHOR_NAME, AUTHOR_PATH, personSchema } from "@/lib/schema";
import { AUTHOR_BIO, AUTHOR_JOB_TITLE, AUTHOR_SIGNATURE } from "@/lib/author";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BubbleCard } from "@/components/BubbleCard";

export const metadata: Metadata = buildMetadata({
  title: `${AUTHOR_NAME}, founder and editor`,
  description: `${AUTHOR_NAME} founded RentX, maintains its BEA and Census data and writes every article. How the work is done and everything published so far.`,
  path: AUTHOR_PATH
});

export default function AuthorPage() {
  const articles = [
    ...INSIGHTS.map((i) => ({ href: `/insights/${i.slug}/`, title: i.meta.title, date: i.meta.date, updated: i.meta.updatedAt, kind: "Article" })),
    ...GUIDES.map((g) => ({ href: `/guides/${g.slug}/`, title: g.meta.title, date: g.meta.date, updated: g.meta.updatedAt, kind: "Guide" }))
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema()) }} />
      <header className="space-y-4 border-b border-line pb-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About", href: "/about" }, { label: AUTHOR_NAME }]} />
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{AUTHOR_NAME}</h1>
        <p className="text-lg text-ink/80">{AUTHOR_JOB_TITLE}</p>
      </header>

      <BubbleCard as="section" className="max-w-prose space-y-8 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">About the author: why I built RentX</h2>
          {AUTHOR_BIO.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
          <p className="font-semibold text-ink">{AUTHOR_SIGNATURE}</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">What {AUTHOR_NAME} does at RentX</h2>
          <p>
            {AUTHOR_NAME} founded RentX and is its only writer and editor. The work covers three things: keeping the place
            data current by rebuilding it from each new release of the BEA Regional Price Parities and the Census American
            Community Survey; researching and writing every article and guide; and answering readers&apos; questions and
            correction requests sent to support@rentx.us.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">How the articles are written</h2>
          <p>
            Each article starts from one question a person planning a move would ask, and answers it with figures from the
            agency that publishes them, linked in the text. Tables are generated from RentX&apos;s own copy of the data,
            figures in the text are checked against those files before publishing, and every article carries its
            publication date and the date of its last real update. The full process is in the{" "}
            <Link className="text-link" href="/editorial-policy">Editorial Policy</Link> and the{" "}
            <Link className="text-link" href="/methodology">methodology page</Link>.
          </p>
          <p>
            RentX does not take payments from agents, lenders or advertisers for coverage; see the{" "}
            <Link className="text-link" href="/advertising-disclosure">Advertising Disclosure</Link>.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Contact</h2>
          <p>
            Questions or corrections: <a className="text-link" href="mailto:support@rentx.us">support@rentx.us</a> or the{" "}
            <Link className="text-link" href="/contact">contact form</Link>.
          </p>
        </section>
      </BubbleCard>

      <section aria-labelledby="published" className="space-y-4">
        <h2 id="published" className="section-title">
          Published on RentX ({articles.length})
        </h2>
        <ul className="divide-y divide-line rounded-card border border-line bg-white">
          {articles.map((a) => (
            <li key={a.href} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-baseline sm:justify-between">
              <Link href={a.href as Route} className="font-semibold text-ink no-underline hover:text-brand">
                {a.title}
              </Link>
              <span className="shrink-0 text-sm text-muted">
                {a.kind} · <time dateTime={a.date}>{formatDateLabel(a.date)}</time>
                {a.updated && a.updated !== a.date ? <> · Updated <time dateTime={a.updated}>{formatDateLabel(a.updated)}</time></> : null}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
