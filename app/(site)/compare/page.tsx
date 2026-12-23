import { AdSlot } from "@/components/AdSlot";
import type { Metadata, Route } from "next";
import { PageHero } from "@/components/PageHero";
import { getPhoto } from "@/lib/photos";
import Link from "next/link";
import { ACS_PERIOD, LATEST_RPP_YEAR, getCities } from "@/lib/data";
import { usd } from "@/lib/metrics";
import { FAQ, type FAQItem } from "@/components/FAQ";
import { PopularGuides } from "@/components/PopularGuides";
import { getAllLinkedPairs, getFeaturedPairs } from "@/lib/comparePairs";
import { QuickCompare } from "@/components/QuickCompare";
import { TITLE_YEAR, buildMetadata } from "@/lib/seo";
import { CompareWidget } from "@/components/CompareWidget";

export const metadata: Metadata = buildMetadata({
  title: `Cost of Living Comparison Calculator for US Cities (${TITLE_YEAR})`,
  description:
    "Compare cost of living in any two of 100+ US cities: prices, rent, income and property tax. Official BEA and Census data. Free, no sign-up.",
  path: "/compare/"
});

export default function ComparePage() {
  const cities = getCities();

  const bySlug = new Map(cities.map((c) => [c.slug, c]));
  const pairs = getFeaturedPairs().map((pair) => {
    const [a, b] = pair.split("-vs-");
    return { from: bySlug.get(a)!, to: bySlug.get(b)! };
  });
  const sameState = pairs.filter((p) => p.from.stateCode === p.to.stateCode);
  const crossState = pairs.filter((p) => p.from.stateCode !== p.to.stateCode);

  const groups = [
    {
      title: "Moves within the same state",
      text: "Staying in-state keeps your state taxes and licensing the same. See how much a different metro changes prices and rent.",
      pairs: sameState
    },
    {
      title: "Moves across state lines",
      text: "Common relocations between large metros, including moves out of the most expensive coastal areas.",
      pairs: crossState
    }
  ];

  const boston = bySlug.get("boston-ma")!;
  const raleigh = bySlug.get("raleigh-nc")!;
  const [bosAll, ralAll] = [boston.metro.rpp.all, raleigh.metro.rpp.all];
  const example = usd.format((75000 * ralAll) / bosAll);
  const cheaper = (((bosAll - ralAll) / bosAll) * 100).toFixed(1);

  const howText = `Pick the city you live in and the one you are considering, then compare the two metro areas' BEA price levels, where 100 is the US average. In ${LATEST_RPP_YEAR} the Boston metro was at ${bosAll.toFixed(1)} and Raleigh at ${ralAll.toFixed(1)}, so the same goods, services and rent cost ${cheaper}% less in Raleigh. After that, look at median rent and household income, which are listed for each city.`;
  const salaryText = `Multiply your salary by the new metro's price level and divide by the price level where you live now. For $75,000 in Boston, moving to Raleigh: $75,000 × ${ralAll.toFixed(1)} ÷ ${bosAll.toFixed(1)} = ${example} for the same buying power, before taxes.`;
  const faqs: FAQItem[] = [
    { question: "How do I compare cost of living between two cities?", answer: howText },
    {
      question: "What salary do I need to move from one city to another?",
      text: `${salaryText} Our salary comparison by city covers the 30 largest metros.`,
      answer: (
        <>
          {salaryText} Our{" "}
          <Link href={"/insights/salary-comparison-by-city/" as Route} className="text-link">
            salary comparison by city
          </Link>{" "}
          covers the 30 largest metros.
        </>
      )
    },
    {
      question: "Does the comparison include housing costs?",
      answer: `Yes. BEA's rents price level compares similar homes, so it is the fairer housing cost comparison between metros. Median rent and home value come from the Census Bureau and describe the homes people live in now, which can differ in size and age from one city to the next.`
    },
    {
      question: "Does it include taxes?",
      answer: "Only property tax, shown as the median yearly bill that owners report to the Census Bureau. Income and sales taxes are not included, so compare take-home pay separately before you accept an offer."
    },
    {
      question: "How current is the data?",
      answer: `Price levels are for ${LATEST_RPP_YEAR}, which BEA released in December 2026. Rent, home value, income and property tax are Census American Community Survey estimates for ${ACS_PERIOD.replace("-", "–")}, so asking rents today are usually higher.`
    }
  ];

  return (
    <div className="space-y-14">
      <div className="space-y-8 sm:space-y-14">
      <PageHero
        photo={getPhoto("page-compare")}
        size="compact"
        eyebrow="Compare"
        title="Cost of living comparison calculator"
        lead="100+ US cities, official BEA and Census data. Free, no sign-up."
      />

      <CompareWidget cities={cities.map((c) => ({ slug: c.slug, cityName: c.cityName, stateCode: c.stateCode }))} pairs={getAllLinkedPairs()} />
      </div>

      <QuickCompare prebuilt={getAllLinkedPairs()} />

      <section aria-labelledby="how-heading" className="max-w-3xl space-y-4 text-[17px] leading-relaxed text-ink/80">
        <h2 id="how-heading" className="section-title text-ink">
          How the comparison works
        </h2>
        <p>
          The calculator puts two cities next to each other using the Bureau of Economic Analysis&apos;s Regional Price Parities (RPPs) for{" "}
          {LATEST_RPP_YEAR}. An RPP is the price of the same mix of goods, services and rent in one metro area, with the US average set to 100. A
          metro at 110 is about 10% more expensive than average. BEA publishes separate levels for rents, goods, utilities and other services, so
          you can see where a difference comes from.
        </p>
        <p>
          Median rent, home value, household income and property tax come from the Census Bureau&apos;s American Community Survey for{" "}
          {ACS_PERIOD.replace("-", "–")}. Dividing one price level by the other gives the salary that would buy the same in the new city. The{" "}
          <Link href="/methodology" className="text-link">
            methodology page
          </Link>{" "}
          explains each source and its limits.
        </p>
      </section>

      {groups.map((group, g) => [
        // Ads go between groups, never inside a list of links: after the first group, and after the
        // middle one when there are at least four.
        g === 1 || (groups.length >= 4 && g === Math.ceil(groups.length / 2) && g > 2) ? (
          <AdSlot key={`ad-${g}`} format="display" placement={g === 1 ? "list-after-first-group" : "list-middle"} />
        ) : null,
        <section key={group.title} className="space-y-5">
          <div>
            <h2 className="section-title">{group.title}</h2>
            <p className="mt-1 text-[16px] text-ink/75">{group.text}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.pairs.map(({ from, to }) => {
              const pct = Math.round(((to.metro.rpp.all - from.metro.rpp.all) / from.metro.rpp.all) * 1000) / 10;
              return (
                <li key={`${from.slug}-${to.slug}`}>
                  <Link
                    href={`/compare/${from.slug}-vs-${to.slug}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-line bg-white p-4 no-underline transition-colors hover:border-sign"
                  >
                    <span className="font-semibold text-ink">
                      {from.cityName} to {to.cityName}
                    </span>
                    <span
                      className={`shrink-0 rounded-md px-2 py-1 text-sm font-bold ${
                        pct > 0 ? "bg-pricier-soft text-pricier-ink" : pct < 0 ? "bg-cheaper-soft text-cheaper-ink" : "bg-paper text-muted"
                      }`}
                    >
                      {pct === 0 ? "Same" : `${pct > 0 ? "+" : "−"}${Math.abs(pct).toFixed(1)}%`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ])}

      <PopularGuides />

      <section className="max-w-3xl">
        <FAQ items={faqs} heading="Cost of living comparison: common questions" />
      </section>
    </div>
  );
}
