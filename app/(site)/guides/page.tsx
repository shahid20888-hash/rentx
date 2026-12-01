import type { Metadata } from "next";
import { GUIDES } from "@/lib/guides";
import { buildMetadata } from "@/lib/seo";
import { getPhoto } from "@/lib/photos";
import { guideCover, readingMinutes } from "@/lib/articleInfo";
import { PageHero } from "@/components/PageHero";
import { Magazine } from "@/components/interactive/Magazine";

export const metadata: Metadata = buildMetadata({
  title: "Moving guides",
  description: "Practical guides for reading RentX data, researching a move and deciding whether to rent or buy.",
  path: "/guides/"
});

export default function GuidesPage() {
  const items = GUIDES.map((g) => ({
    href: `/guides/${g.slug}/`,
    title: g.meta.title,
    description: g.meta.description,
    chip: "Moving guide",
    minutes: readingMinutes("guides", g.slug),
    date: g.meta.date,
    updated: g.meta.updatedAt,
    photo: guideCover(g.slug)
  }));

  return (
    <div className="space-y-12">
      <PageHero
        photo={getPhoto("page-guides")}
        size="compact"
        eyebrow="Guides"
        title="Moving guides"
        lead="Step-by-step help for using the data, researching a new city and deciding whether to rent or buy."
      />
      <Magazine items={items} categories={[]} />
    </div>
  );
}
