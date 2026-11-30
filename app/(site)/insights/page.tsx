import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { INSIGHTS, INSIGHTS_PUBLISHED } from "@/lib/insights";
import { formatDateLabel } from "@/lib/date";

export const metadata: Metadata = buildMetadata({
  title: "Insights: cost-of-living analysis from federal data",
  description:
    "Original analysis of US prices, rents and incomes built on BEA and Census data: state rankings, rent vs buy, moving costs, and how to check agents and find free help.",
  path: "/insights/"
});

const TOPICS = [
  { key: "prices", label: "Prices and incomes" },
  { key: "housing", label: "Renting and buying" },
  { key: "moving", label: "Planning a move" },
  { key: "help", label: "Getting help" }
] as const;

export default function InsightsPage() {
  if (!INSIGHTS_PUBLISHED) notFound();

  return (
    <div className="space-y-12">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Insights</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">
          Analysis written by Shahid Saleem from the same BEA and Census data behind every RentX page. Each article
          answers one question, shows its tables and cites its sources.
        </p>
      </header>

      {TOPICS.map((topic) => {
        const items = INSIGHTS.filter((i) => i.meta.topic === topic.key);
        if (!items.length) return null;
        return (
          <section key={topic.key} aria-labelledby={`topic-${topic.key}`} className="space-y-5">
            <h2 id={`topic-${topic.key}`} className="section-title">
              {topic.label}
            </h2>
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/insights/${item.slug}`}
                    className="group block overflow-hidden rounded-xl border border-line bg-white no-underline transition-colors hover:border-sign focus-visible:border-sign"
                  >
                    <Image src={item.meta.coverImage} alt="" width={1200} height={630} className="h-auto w-full" />
                    <div className="space-y-2 p-5">
                      <h3 className="font-display text-lg font-bold leading-snug text-ink group-hover:text-sign">{item.meta.title}</h3>
                      <p className="text-[15px] leading-relaxed text-ink/75">{item.meta.description}</p>
                      <p className="text-sm text-muted">{formatDateLabel(item.meta.date)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
