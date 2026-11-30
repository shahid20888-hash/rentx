import { getCities } from "./data";

/** Pairs that are pre-built and listed in the sitemap. Other pairs still render on demand. */
export function getFeaturedPairs(): string[] {
  const cities = getCities();
  return cities.flatMap((city) =>
    cities
      .filter((other) => other.slug !== city.slug)
      .slice(0, 2)
      .map((other) => `${city.slug}-vs-${other.slug}`)
  );
}
