import type { Metadata } from "next";
import { getCities } from "@/lib/data";
import { CityCard } from "@/components/CityCard";
import { buildMetadata } from "@/lib/seo";
import { SourceNote } from "@/components/SourceNote";

export const metadata: Metadata = buildMetadata({
  title: "Cities",
  description: "Price levels, rents and incomes for the main city of each of the 100 largest US metro areas, from BEA and Census data.",
  path: "/cities/"
});

export default function CitiesPage() {
  const cities = getCities();

  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Explore cost of living by city
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">
          RentX covers the main city of each of the 100 largest US metro areas, plus Cambridge and Boulder. The number
          on each card is the metro area&apos;s overall price level from the Bureau of Economic Analysis, where the US
          average is 100. Cities are listed by metro population, largest first.
        </p>
      </header>

      <section aria-label="Cities" className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => (
          <CityCard
            key={city.slug}
            name={city.cityName}
            stateCode={city.stateCode}
            slug={city.slug}
            summary={`Cost of living breakdown for ${city.cityName}, ${city.stateCode}.`}
            costIndex={city.metro.rpp.all}
          />
        ))}
      </section>
      <SourceNote sources={["bea", "popest"]} />
    </div>
  );
}
