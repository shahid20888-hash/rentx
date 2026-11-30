import CostOfLivingBasics from "@/content/guides/cost-of-living-basics.mdx";
import MovingChecklist from "@/content/guides/moving-checklist.mdx";
import RentVsBuy from "@/content/guides/rent-vs-buy.mdx";

export type GuideMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
  coverImage?: string;
  toc?: { id: string; label: string }[];
};

export type GuideDefinition = {
  slug: string;
  meta: GuideMeta;
  Component: (props: Record<string, unknown>) => JSX.Element;
};

export const GUIDES: GuideDefinition[] = [
  {
    slug: "cost-of-living-basics",
    meta: {
      slug: "cost-of-living-basics",
      title: "How to Read a RentX City Page",
      description: "A walk through every part of a RentX city page: what each price level, dollar figure and chart means, and five practical ways to use them.",
      date: "2025-01-10",
      updatedAt: "2026-11-30",
      author: "Shahid Saleem",
      toc: [
        { id: "the-four-headline-figures", label: "The four headline figures" },
        { id: "price-levels-by-category", label: "Price levels by category" },
        { id: "translate-your-budget", label: "Translate your budget" },
        { id: "rent-home-values-and-income", label: "Rent, home values and income" },
        { id: "the-two-charts", label: "The two charts" },
        { id: "what-the-numbers-say", label: "What the numbers say" },
        { id: "local-help", label: "Local help" },
        { id: "five-ways-to-use-a-city-page", label: "Five ways to use a city page" },
        { id: "where-the-data-comes-from", label: "Where the data comes from" }
      ]
    },
    Component: CostOfLivingBasics
  },
  {
    slug: "moving-checklist",
    meta: {
      slug: "moving-checklist",
      title: "Moving Checklist: Research Before You Choose a City",
      description: "A four-round checklist for narrowing a long list of possible cities to one, with the data checks and official sources to use in each round.",
      date: "2025-02-05",
      updatedAt: "2026-11-30",
      author: "Shahid Saleem",
      toc: [
        { id: "round-1-from-a-long-list-to-five-places", label: "Round 1: from a long list to five places" },
        { id: "round-2-from-five-places-to-two", label: "Round 2: from five places to two" },
        { id: "round-3-the-visit", label: "Round 3: the visit" },
        { id: "round-4-before-you-commit", label: "Round 4: before you commit" },
        { id: "a-one-page-summary", label: "A one-page summary" },
        { id: "free-help-along-the-way", label: "Free help along the way" }
      ]
    },
    Component: MovingChecklist
  },
  {
    slug: "rent-vs-buy",
    meta: {
      slug: "rent-vs-buy",
      title: "Rent or Buy? An Eight-Question Worksheet",
      description: "Eight questions that decide whether renting or buying suits you, with what to look up for each and two worked answers.",
      date: "2025-03-12",
      updatedAt: "2026-11-30",
      author: "Shahid Saleem",
      toc: [
        { id: "how-to-use-the-worksheet", label: "How to use the worksheet" },
        { id: "1-how-long-will-you-live-there", label: "1. How long will you live there?" },
        { id: "2-do-you-have-the-down-payment-and-a-cushion", label: "2. Do you have the down payment and a cushion?" },
        { id: "3-how-does-the-local-price-to-rent-ratio-look", label: "3. How does the local price-to-rent ratio look?" },
        { id: "4-what-monthly-payment-would-you-actually-face", label: "4. What monthly payment would you actually face?" },
        { id: "5-how-stable-is-your-income", label: "5. How stable is your income?" },
        { id: "6-can-you-handle-the-work-and-the-surprises", label: "6. Can you handle the work and the surprises?" },
        { id: "7-what-would-the-down-payment-do-otherwise", label: "7. What would the down payment do otherwise?" },
        { id: "8-what-matters-to-you-that-the-numbers-miss", label: "8. What matters to you that the numbers miss?" },
        { id: "scoring", label: "Scoring" },
        { id: "two-worked-answers", label: "Two worked answers" },
        { id: "free-independent-help", label: "Free, independent help" }
      ]
    },
    Component: RentVsBuy
  }
];

export function getLatestGuides(limit = 3): GuideMeta[] {
  return [...GUIDES]
    .sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1))
    .slice(0, limit)
    .map((guide) => guide.meta);
}

export function getGuideBySlug(slug: string): GuideDefinition | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}



