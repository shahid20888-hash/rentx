import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCities } from "@/lib/data";
import { getFeaturedPairs } from "@/lib/comparePairs";
import type { City } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { COST_ROWS } from "@/components/CostBreakdownTable";
import { IndexMeter } from "@/components/IndexMeter";
import { FAQ } from "@/components/FAQ";
import { AdSlot } from "@/components/AdSlot";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/Button";

type ComparePairPageProps = {
  params: Promise<{ pair: string }>;
};

export function generateStaticParams() {
  return getFeaturedPairs().map((pair) => ({ pair }));
}

function resolvePair(pair: string): [City, City] | null {
  const [fromSlug, toSlug] = pair.split("-vs-");
  const cities = getCities();
  const from = cities.find((city) => city.slug === fromSlug);
  const to = cities.find((city) => city.slug === toSlug);
  return from && to && from.slug !== to.slug ? [from, to] : null;
}

/** How much more (+) or less (-) living in `to` costs than in `from`, in percent. */
function pctChange(fromValue: number, toValue: number) {
  return Math.round(((toValue - fromValue) / fromValue) * 100);
}

function describeChange(pct: number) {
  if (pct === 0) return "about the same";
  return `${Math.abs(pct)}% ${pct > 0 ? "more" : "less"}`;
}

export async function generateMetadata({ params }: ComparePairPageProps): Promise<Metadata> {
  const { pair } = await params;
  const resolved = resolvePair(pair);
  if (!resolved) return { title: "Comparison not found" };
  const [from, to] = resolved;
  const pct = pctChange(from.indices.overall, to.indices.overall);
  return buildMetadata({
    title: `${from.cityName} vs ${to.cityName} cost of living`,
    description: `Moving from ${from.cityName}, ${from.stateCode} to ${to.cityName}, ${to.stateCode}? Overall costs are ${describeChange(
      pct
    )}. Compare rent, home prices, groceries, utilities, transport and healthcare side by side.`,
    path: `/compare/${pair}/`
  });
}

export default async function ComparePairPage({ params }: ComparePairPageProps) {
  const { pair } = await params;
  const resolved = resolvePair(pair);
  if (!resolved) {
    notFound();
  }
  const [from, to] = resolved;
  const overallPct = pctChange(from.indices.overall, to.indices.overall);

  const rows = COST_ROWS.map((row) => {
    const a = from.indices[row.key];
    const b = to.indices[row.key];
    return { ...row, a, b, pct: pctChange(a, b) };
  });
  const categoryRows = rows.filter((row) => row.key !== "overall");
  const biggestJump = [...categoryRows].sort((x, y) => y.pct - x.pct)[0];
  const biggestDrop = [...categoryRows].sort((x, y) => x.pct - y.pct)[0];

  // Salary needed in the destination to keep the same lifestyle, for a few example incomes.
  const salaries = [50000, 75000, 100000];
  const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const equivalent = (amount: number) =>
    Math.round((amount * (to.indices.overall / from.indices.overall)) / 500) * 500;

  const faqs = [
    {
      question: `Is ${to.cityName} cheaper than ${from.cityName}?`,
      answer:
        overallPct === 0
          ? `Overall, the two cities cost about the same (index ${from.indices.overall} vs ${to.indices.overall}).`
          : `${overallPct < 0 ? "Yes" : "No"}. Living in ${to.cityName} costs ${describeChange(overallPct)} than ${from.cityName} overall (index ${to.indices.overall} vs ${from.indices.overall}).`
    },
    {
      question: `What salary do I need in ${to.cityName} to match $75,000 in ${from.cityName}?`,
      answer: `About ${usd.format(equivalent(75000))} a year, based on the overall cost index. Taxes and your own spending pattern will change the exact figure.`
    },
    {
      question: `Which costs change the most between ${from.cityName} and ${to.cityName}?`,
      answer: `${biggestJump.label} changes the most upward (${describeChange(biggestJump.pct)} in ${to.cityName}), while ${biggestDrop.label.toLowerCase()} changes the most downward (${describeChange(biggestDrop.pct)}).`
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

        <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
          {[from, to].map((city, i) => (
            <div key={city.slug} className={`${i === 1 ? "md:order-3" : ""} sign-panel px-6 py-6 sm:px-8`}>
              <p className="text-sm text-white/70">{i === 0 ? "Moving from" : "Moving to"}</p>
              <p className="mt-1 font-display text-2xl font-bold">
                {city.cityName}, {city.stateCode}
              </p>
              <p className="mt-4 font-display text-5xl font-extrabold leading-none">{city.indices.overall}</p>
              <p className="mt-1 text-sm text-white/70">overall cost index</p>
            </div>
          ))}
          <div className="flex items-center justify-center md:order-2">
            <p
              className={`rounded-xl px-5 py-4 text-center font-display text-lg font-bold ${
                overallPct > 0 ? "bg-amber-soft text-amber-ink" : "bg-sign-soft text-sign"
              }`}
            >
              {overallPct === 0 ? "Same cost" : `${Math.abs(overallPct)}% ${overallPct > 0 ? "pricier" : "cheaper"}`}
            </p>
          </div>
        </div>

        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">
          Moving from {from.cityName} to {to.cityName}, everyday costs are {describeChange(overallPct)} overall. The
          biggest increase is in {biggestJump.label.toLowerCase()} ({describeChange(biggestJump.pct)}), and the biggest
          saving is in {biggestDrop.label.toLowerCase()} ({describeChange(biggestDrop.pct)}).
        </p>
      </header>

      <section aria-labelledby="side-by-side" className="rounded-xl border border-line bg-white p-6 sm:p-8">
        <h2 id="side-by-side" className="section-title">
          Category by category
        </h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-[15px]">
            <thead className="border-b-2 border-ink text-sm">
              <tr>
                <th scope="col" className="py-3 pr-4 font-semibold">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {from.cityName}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {to.cityName}
                </th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold">
                  Change
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row" className="py-4 pr-4 font-semibold">
                    {row.label}
                  </th>
                  {[row.a, row.b].map((value, i) => (
                    <td key={i} className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-10 font-display text-lg font-extrabold">{value}</span>
                        <div className="flex-1 pt-1">
                          <IndexMeter value={value} size="sm" label={`${row.label}, ${i === 0 ? from.cityName : to.cityName}`} />
                        </div>
                      </div>
                    </td>
                  ))}
                  <td
                    className={`py-4 pl-4 text-right font-semibold ${
                      row.pct > 0 ? "text-amber-ink" : row.pct < 0 ? "text-sign" : "text-muted"
                    }`}
                  >
                    {row.pct === 0 ? "Same" : `${row.pct > 0 ? "+" : "−"}${Math.abs(row.pct)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="salary-heading" className="space-y-5">
        <h2 id="salary-heading" className="section-title">
          Salary to keep the same lifestyle
        </h2>
        <p className="max-w-2xl text-[16px] text-ink/75">
          Based on the overall index, this is roughly what you would need to earn in {to.cityName} to live as you do in{" "}
          {from.cityName}. Taxes are not included.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {salaries.map((amount) => (
            <div key={amount} className="rounded-xl border border-line bg-white p-5">
              <p className="text-sm text-muted">In {from.cityName}</p>
              <p className="font-display text-xl font-bold">{usd.format(amount)}</p>
              <p className="mt-3 text-sm text-muted">In {to.cityName}</p>
              <p className="font-display text-2xl font-extrabold text-sign">{usd.format(equivalent(amount))}</p>
            </div>
          ))}
        </div>
      </section>

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE} />

      <FAQ items={faqs} />

      <div className="flex flex-wrap gap-3">
        <Link href={`/city/${from.slug}`} className={secondaryButtonClass}>
          {from.cityName} details
        </Link>
        <Link href={`/city/${to.slug}`} className={secondaryButtonClass}>
          {to.cityName} details
        </Link>
        <Link href={`/compare/${to.slug}-vs-${from.slug}`} className={primaryButtonClass}>
          Reverse the comparison
        </Link>
      </div>
    </div>
  );
}
