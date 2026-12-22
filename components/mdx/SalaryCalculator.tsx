import data from "@/data/bea-rpp-30-metros.json";
import { getAllLinkedPairs } from "@/lib/comparePairs";
import { SalaryCalculatorForm } from "./SalaryCalculatorForm";

/** Salary calculator for the 30 largest metros. Passes the form only the comparison pages that exist. */
export function SalaryCalculator() {
  const metros = data.metros
    .map((m) => ({ slug: m.slug, city: m.city, all: m.allItems }))
    .sort((a, b) => a.city.localeCompare(b.city));
  const slugs = new Set(metros.map((m) => m.slug));
  const pairs = getAllLinkedPairs().filter((p) => p.split("-vs-").every((s) => slugs.has(s)));
  return <SalaryCalculatorForm metros={metros} pairs={pairs} year={data.dataYear} />;
}
