import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LATEST_RPP_YEAR, getCities } from "@/lib/data";
import { getAllLinkedPairs, isBuiltPair, isIndexedPair } from "@/lib/comparePairs";
import type { City } from "@/lib/data";
import { TITLE_YEAR, buildMetadata, fitTitle } from "@/lib/seo";
import { MovingCosts } from "@/components/MovingCosts";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { COST_ROWS } from "@/components/CostBreakdownTable";
import { IndexMeter } from "@/components/IndexMeter";
import { FAQ } from "@/components/FAQ";
import { AdSlot } from "@/components/AdSlot";
import { SourceNote } from "@/components/SourceNote";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/Button";
import { Photo } from "@/components/Photo";
import { MorphLink } from "@/components/interactive/MorphLink";
import { cityHero } from "@/lib/photos";
import { milesBetween, priceToRent, rentShareOfIncome, usd } from "@/lib/metrics";
import { compareFacts, compareNarrative } from "@/lib/compareNarrative";

type ComparePairPageProps = {
  params: Promise<{ pair: string }>;
};

// Static export: every linked pair is pre-built; any other pair is shown on /compare/ in the browser.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllLinkedPairs().map((pair) => ({ pair }));
}

function resolvePair(pair: string): [City, City] | null {
  const [fromSlug, toSlug] = pair.split("-vs-");
  const cities = getCities();
  const from = cities.find((city) => city.slug === fromSlug);
  const to = cities.find((city) => city.slug === toSlug);
  return from && to && from.slug !== to.slug ? [from, to] : null;
}

/** How much more (+) or less (-) `to` costs than `from`, in percent, from price parities. */
function pctChange(fromValue: number, toValue: number) {
  return Math.round(((toValue - fromValue) / fromValue) * 1000) / 10;
}

function describeChange(pct: number) {
  if (Math.abs(pct) < 0.5) return "about the same";
  return `${Math.abs(pct).toFixed(1)}% ${pct > 0 ? "more" : "less"}`;
}

const acsOf = (c: City) => c.cityAcs ?? c.metro.acs;

type CategoryChange = { label: string; pct: number };

/** Names the categories that move most, worded correctly whether every category rises, falls or both. */
function categorySentence(up: CategoryChange, down: CategoryChange) {
  const name = (r: CategoryChange) => r.label.toLowerCase();
  if (up.pct > 0.5 && down.pct < -0.5)
    return `The biggest increase is in ${name(up)} (${describeChange(up.pct)}) and the biggest saving in ${name(down)} (${describeChange(down.pct)}).`;
  if (down.pct < -0.5) return `Every category is cheaper or about the same; the biggest saving is in ${name(down)} (${describeChange(down.pct)}) and the smallest in ${name(up)} (${describeChange(up.pct)}).`;
  if (up.pct > 0.5) return `Every category costs more or about the same; the biggest increase is in ${name(up)} (${describeChange(up.pct)}) and the smallest in ${name(down)} (${describeChange(down.pct)}).`;
  return "Category by category, prices are within half a percent of each other.";
}

export async function generateMetadata({ params }: ComparePairPageProps): Promise<Metadata> {
  const { pair } = await params;
  const resolved = resolvePair(pair);
  if (!resolved) return { title: "Comparison not found" };
  const [from, to] = resolved;
  const pct = pctChange(from.metro.rpp.all, to.metro.rpp.all);
  return buildMetadata({
    title: fitTitle([
      `Moving from ${from.cityName} to ${to.cityName}: Cost of Living Compared (${TITLE_YEAR})`,
      `Moving from ${from.cityName} to ${to.cityName}: Cost of Living (${TITLE_YEAR})`,
      `Moving from ${from.cityName} to ${to.cityName} (${TITLE_YEAR})`,
      `${from.cityName} vs ${to.cityName} cost of living`
    ]),
    description: `Moving from ${from.cityName}, ${from.stateCode} to ${to.cityName}, ${to.stateCode}? Prices are ${describeChange(
      pct
    )} (BEA ${LATEST_RPP_YEAR}). Median rent ${usd.format(acsOf(from).medianRent)} vs ${usd.format(acsOf(to).medianRent)}.`,
    path: `/compare/${pair}/`,
    noindex: !isIndexedPair(pair)
  });
}

export default async function ComparePairPage({ params }: ComparePairPageProps) {
  const { pair } = await params;
  const resolved = resolvePair(pair);
  if (!resolved) {
    notFound();
  }
  const [from, to] = resolved;
  const a = acsOf(from);
  const b = acsOf(to);
  const overallPct = pctChange(from.metro.rpp.all, to.metro.rpp.all);
  const miles = Math.round(milesBetween(from, to));
  const narrative = compareNarrative(from, to);
  const facts = compareFacts(from, to);

  const rows = COST_ROWS.map((row) => {
    const va = from.metro.rpp[row.key];
    const vb = to.metro.rpp[row.key];
    return { ...row, a: va, b: vb, pct: pctChange(va, vb) };
  });
  const categoryRows = rows.filter((row) => row.key !== "all");
  const biggestJump = [...categoryRows].sort((x, y) => y.pct - x.pct)[0];
  const biggestDrop = [...categoryRows].sort((x, y) => x.pct - y.pct)[0];

  // Salary needed in the destination to keep the same purchasing power, from the all-items parity ratio.
  const salaries = [50000, 75000, 100000];
  const equivalent = (amount: number) => Math.round((amount * (to.metro.rpp.all / from.metro.rpp.all)) / 500) * 500;
  const sameMetro = from.metro.code === to.metro.code;

  const dollarRows = [
    { label: "Median gross rent / month", a: usd.format(a.medianRent), b: usd.format(b.medianRent) },
    { label: "Median home value", a: a.medianHomeValue ? usd.format(a.medianHomeValue) : "n/a", b: b.medianHomeValue ? usd.format(b.medianHomeValue) : "n/a" },
    { label: "Median household income", a: usd.format(a.medianIncome), b: usd.format(b.medianIncome) },
    { label: "Rent as share of income", a: `${Math.round(rentShareOfIncome(a) * 100)}%`, b: `${Math.round(rentShareOfIncome(b) * 100)}%` },
    { label: "Price-to-rent ratio", a: priceToRent(a)?.toFixed(1) ?? "n/a", b: priceToRent(b)?.toFixed(1) ?? "n/a" }
  ];

  const faqs = [
    {
      question: `Is ${to.cityName} cheaper than ${from.cityName}?`,
      answer: sameMetro
        ? `Both cities are in the ${from.metro.name} metro area, so BEA gives them the same price level (${from.metro.rpp.all.toFixed(1)}). The difference is in rents and incomes: ${usd.format(a.medianRent)} vs ${usd.format(b.medianRent)} median rent.`
        : `${overallPct < 0 ? "Yes" : "No"}. Overall prices in the ${to.cityName} metro are ${describeChange(overallPct)} than in the ${from.cityName} metro (BEA price levels ${to.metro.rpp.all.toFixed(1)} vs ${from.metro.rpp.all.toFixed(1)}, US = 100).`
    },
    {
      question: `What salary do I need in ${to.cityName} to match $75,000 in ${from.cityName}?`,
      answer: `About ${usd.format(equivalent(75000))} a year to buy the same basket of goods and services, based on the ratio of BEA's ${LATEST_RPP_YEAR} price levels. State and local taxes are not included and can change the answer.`
    },
    {
      question: `How far apart are ${from.cityName} and ${to.cityName}?`,
      answer: `About ${miles} miles in a straight line between city centers. Driving distance is longer.`
    }
  ];

  return (
    <div className="space-y-14">
      <header className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Compare", href: "/compare" },
            { label: `${from.cityName} vs ${to.cityName}` }
          ]}
        />
        <h1 className="max-w-4xl font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          {from.cityName} vs {to.cityName}: cost of living compared
        </h1>

        <div className="relative grid gap-1 overflow-hidden rounded-[28px] md:grid-cols-2">
          {[from, to].map((city, i) => (
            <MorphLink key={city.slug} href={`/city/${city.slug}/`} className="photo-card group relative block min-h-[220px] rounded-none text-white sm:min-h-[300px]">
              <Photo photo={cityHero(city.slug)} sizes="(min-width: 768px) 50vw, 100vw" fill credit="none" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-sm text-white/80">{i === 0 ? "Moving from" : "Moving to"}</p>
                <p className="font-display text-3xl font-semibold text-white">
                  {city.cityName}, {city.stateCode}
                </p>
                <p className="mt-2 font-display text-5xl font-semibold leading-none text-white">{city.metro.rpp.all.toFixed(1)}</p>
                <p className="mt-1 text-sm text-white/80">overall price level, US = 100</p>
              </div>
            </MorphLink>
          ))}
          <div className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block">
            <span className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-white text-center shadow-lift">
              <span className="font-display text-lg font-semibold leading-none text-ink">vs</span>
              <span className={`mt-1 text-xs font-bold ${overallPct > 0 ? "text-pricier-ink" : overallPct < 0 ? "text-cheaper-ink" : "text-muted"}`}>
                {Math.abs(overallPct) < 0.5 ? "same" : `${overallPct > 0 ? "+" : "−"}${Math.abs(overallPct).toFixed(1)}%`}
              </span>
            </span>
          </div>
        </div>

        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          {sameMetro
            ? `${from.cityName} and ${to.cityName} share a metro area, so BEA's price levels are identical. Rent and income differences between the two cities are in the table below.`
            : `Moving from ${from.cityName} to ${to.cityName}, overall prices are ${describeChange(overallPct)} (BEA, ${LATEST_RPP_YEAR}). ${categorySentence(biggestJump, biggestDrop)} Median rent goes from ${usd.format(a.medianRent)} to ${usd.format(b.medianRent)} a month (Census, 2020–2024).`}
        </p>
      </header>

      <section aria-labelledby="side-by-side" className="rounded-card border border-line bg-white p-6 sm:p-8">
        <h2 id="side-by-side" className="section-title">
          Price levels, category by category
        </h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-[15px]">
            <thead className="border-b-2 border-ink text-sm">
              <tr>
                <th scope="col" className="py-3 pr-4 font-semibold">Category</th>
                <th scope="col" className="px-4 py-3 font-semibold">{from.cityName} metro</th>
                <th scope="col" className="px-4 py-3 font-semibold">{to.cityName} metro</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row" className="py-4 pr-4 font-semibold">{row.label}</th>
                  {[row.a, row.b].map((value, i) => (
                    <td key={i} className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-12 font-display text-lg font-extrabold">{value.toFixed(1)}</span>
                        <div className="flex-1 pt-1">
                          <IndexMeter value={value} size="sm" label={`${row.label}, ${i === 0 ? from.cityName : to.cityName}`} />
                        </div>
                      </div>
                    </td>
                  ))}
                  <td className={`py-4 pl-4 text-right font-semibold ${row.pct > 0 ? "text-pricier-ink" : row.pct < 0 ? "text-cheaper-ink" : "text-muted"}`}>
                    {Math.abs(row.pct) < 0.5 ? "Same" : `${row.pct > 0 ? "+" : "−"}${Math.abs(row.pct).toFixed(1)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SourceNote sources={["bea"]} className="mt-4" />
      </section>

      <AdSlot format="display" placement="compare-after-table" />

      <section aria-labelledby="dollars-heading" className="rounded-card border border-line bg-white p-6 sm:p-8">
        <h2 id="dollars-heading" className="section-title">
          Rent, home values and income
        </h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[15px]">
            <thead className="border-b-2 border-ink text-sm">
              <tr>
                <th scope="col" className="py-3 pr-4 font-semibold">Measure</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">{from.cityName}</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold">{to.cityName}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {dollarRows.map((r) => (
                <tr key={r.label}>
                  <th scope="row" className="py-3 pr-4 font-semibold">{r.label}</th>
                  <td className="px-4 py-3 text-right tabular-nums">{r.a}</td>
                  <td className="py-3 pl-4 text-right tabular-nums">{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SourceNote sources={["acs"]} className="mt-4" note="City figures, not metro-wide." />
      </section>

      <section aria-labelledby="beyond-heading" className="space-y-6">
        <h2 id="beyond-heading" className="section-title">
          Beyond the price index: {from.cityName} and {to.cityName} side by side
        </h2>
        {narrative.map((n) => (
          <div key={n.heading} className="max-w-3xl">
            <h3 className="font-display text-xl font-semibold text-ink">{n.heading}</h3>
            <p className="mt-2 text-[17px] leading-relaxed text-ink/80">{n.text}</p>
          </div>
        ))}
        <div className="overflow-x-auto rounded-card border border-line bg-white p-6 sm:p-8">
          <table className="w-full min-w-[560px] text-left text-[15px]">
            <caption className="sr-only">Housing cost burden, property taxes, commute and household size</caption>
            <thead className="border-b-2 border-ink text-sm">
              <tr>
                <th scope="col" className="py-3 pr-4 font-semibold">Measure</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">{from.cityName}</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">{to.cityName}</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold">US</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {facts.map((r) => (
                <tr key={r.label}>
                  <th scope="row" className="py-3 pr-4 font-semibold">{r.label}</th>
                  <td className="px-4 py-3 text-right tabular-nums">{r.a}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.b}</td>
                  <td className="py-3 pl-4 text-right tabular-nums text-muted">{r.us}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <SourceNote sources={["acs"]} className="mt-4" note="City figures. Tables B25070, B25103, B08013/B08303 and B25010." />
        </div>
      </section>

      {!sameMetro && (
        <section aria-labelledby="salary-heading" className="space-y-5">
          <h2 id="salary-heading" className="section-title">
            Salary to keep the same buying power
          </h2>
          <p className="max-w-2xl text-[16px] text-ink/80">
            Each figure is the {from.cityName} salary multiplied by the ratio of the two metros&apos; overall price levels
            ({to.metro.rpp.all.toFixed(1)} ÷ {from.metro.rpp.all.toFixed(1)}). Taxes are not included.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {salaries.map((amount) => (
              <div key={amount} className="rounded-card border border-line bg-white p-5">
                <p className="text-sm text-muted">In {from.cityName}</p>
                <p className="font-display text-xl font-bold">{usd.format(amount)}</p>
                <p className="mt-3 text-sm text-muted">In {to.cityName}</p>
                <p className={`font-display text-2xl font-extrabold ${equivalent(amount) > amount ? "text-pricier-ink" : "text-cheaper-ink"}`}>{usd.format(equivalent(amount))}</p>
              </div>
            ))}
          </div>
          <SourceNote sources={["bea"]} />
        </section>
      )}

      <MovingCosts from={from} to={to} a={a} b={b} miles={miles} overallPct={overallPct} equivalent75k={equivalent(75000)} />

      <AdSlot format="inArticle" placement="compare-before-faq" />

      <FAQ items={faqs} />

      <div className="flex flex-wrap gap-3">
        <Link href={`/city/${from.slug}`} className={secondaryButtonClass}>
          {from.cityName} details
        </Link>
        <Link href={`/city/${to.slug}`} className={secondaryButtonClass}>
          {to.cityName} details
        </Link>
        {isBuiltPair(`${to.slug}-vs-${from.slug}`) && (
          <Link href={`/compare/${to.slug}-vs-${from.slug}`} className={primaryButtonClass}>
            Reverse the comparison
          </Link>
        )}
      </div>
    </div>
  );
}
