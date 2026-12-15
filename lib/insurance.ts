import type { Route } from "next";
import articleData from "@/lib/generated/article-data.json";

type InsuranceFacts = { year: number; us: number; all: Record<string, number>; rank: Record<string, number>; count: number };
const INS = (articleData as unknown as { facts: { insurance: InsuranceFacts } }).facts.insurance;

export const RENTERS_HUB_PATH = "/insights/renters-insurance-by-state/" as Route;
export const NAIC_YEAR = INS.year;
export const US_RENTERS_PREMIUM = INS.us;

/** NAIC average renters (HO-4) premium for a state, or null where NAIC has no value. */
export function rentersInsurance(stateSlug: string): { annual: number; monthly: number; rank: number; count: number; year: number } | null {
  const annual = INS.all[stateSlug];
  if (annual === undefined) return null;
  return { annual, monthly: annual / 12, rank: INS.rank[stateSlug], count: INS.count, year: INS.year };
}
