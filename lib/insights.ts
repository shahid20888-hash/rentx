import MostAndLeastExpensiveStates2024 from "@/content/insights/most-and-least-expensive-states-2024.mdx";
import WhereIncomeGoesFurthest from "@/content/insights/where-income-goes-furthest.mdx";
import PriceToRentRatiosByMetro from "@/content/insights/price-to-rent-ratios-by-metro.mdx";
import HudFairMarketRentsExplained from "@/content/insights/hud-fair-market-rents-explained.mdx";
import MovingFromCaliforniaToTexas from "@/content/insights/moving-from-california-to-texas.mdx";
import NewYorkVsFloridaCostOfLiving from "@/content/insights/new-york-vs-florida-cost-of-living.mdx";
import CheapestLargeMetrosForRenters from "@/content/insights/cheapest-large-metros-for-renters.mdx";
import SalaryNeededBeforeRelocating from "@/content/insights/salary-needed-before-relocating.mdx";
import UtilityPricesByState from "@/content/insights/utility-prices-by-state.mdx";
import HowToVerifyARealEstateAgentLicense from "@/content/insights/how-to-verify-a-real-estate-agent-license.mdx";
import HudApprovedHousingCounseling from "@/content/insights/hud-approved-housing-counseling.mdx";
import HiddenCostsOfMovingToAnotherState from "@/content/insights/hidden-costs-of-moving-to-another-state.mdx";
import WhatACostOfLivingIndexCanTellYou from "@/content/insights/what-a-cost-of-living-index-can-tell-you.mdx";
import RemoteWorkLowerCostMetroNearAHub from "@/content/insights/remote-work-lower-cost-metro-near-a-hub.mdx";
import FirstTimeBuyerProgramsStateHousingFinanceAgencies from "@/content/insights/first-time-buyer-programs-state-housing-finance-agencies.mdx";

/**
 * Original articles, each built on RentX data and checked with scripts/check-duplicates.ts.
 * Set to false to hide the section if an article ever fails the duplicate check.
 */
export const INSIGHTS_PUBLISHED = true;

export type InsightMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  publishedAt?: string;
  updatedAt?: string;
  author: string;
  /** 1200x630 PNG under /images/insights/. */
  coverImage: string;
  coverAlt: string;
  /** Groups articles for "Keep reading" links. */
  topic: "prices" | "housing" | "moving" | "help";
  /** City slugs discussed in the article; shown as cards below it. */
  relatedCities?: string[];
};

export type InsightDefinition = {
  slug: string;
  meta: InsightMeta;
  Component: (props: Record<string, unknown>) => JSX.Element;
};

export const INSIGHTS: InsightDefinition[] = [
  {
    slug: "most-and-least-expensive-states-2024",
    meta: {
      slug: "most-and-least-expensive-states-2024",
      title: "The Most and Least Expensive States in 2024",
      description: "All 50 states and DC ranked by BEA's 2024 price levels, why rent drives most of the gap, and how to turn the index into a dollar budget.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/most-and-least-expensive-states-2024.png",
      coverAlt: "Cover graphic: The Most and Least Expensive States in 2024 (Arkansas 86.9 \u00b7 California 110.7)",
      topic: "prices",
      relatedCities: ["little-rock-ar", "jackson-ms", "los-angeles-ca", "honolulu-hi", "washington-dc", "miami-fl"]
    },
    Component: MostAndLeastExpensiveStates2024
  },
  {
    slug: "where-income-goes-furthest",
    meta: {
      slug: "where-income-goes-furthest",
      title: "Where a Typical Income Goes Furthest",
      description: "Median household income adjusted for local prices, for every state and the 100 largest metros. Some expensive places come out ahead; Florida does not.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/where-income-goes-furthest.png",
      coverAlt: "Cover graphic: Where a Typical Income Goes Furthest (DC $99,973 \u00b7 Mississippi $64,882)",
      topic: "prices",
      relatedCities: ["san-jose-ca", "raleigh-nc", "provo-ut", "miami-fl", "mcallen-tx", "boston-ma"]
    },
    Component: WhereIncomeGoesFurthest
  },
  {
    slug: "price-to-rent-ratios-by-metro",
    meta: {
      slug: "price-to-rent-ratios-by-metro",
      title: "Rent or Buy? Price-to-Rent Ratios in 100 Metros",
      description: "How many years of rent the typical home costs in each large metro, from McAllen's 12.3 to San Jose's 42.5, and where the ratio misleads.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/price-to-rent-ratios-by-metro.png",
      coverAlt: "Cover graphic: Rent or Buy? Price-to-Rent Ratios in 100 Metros (McAllen 12.3 \u00b7 San Jose 42.5)",
      topic: "housing",
      relatedCities: ["mcallen-tx", "syracuse-ny", "cleveland-oh", "austin-tx", "san-jose-ca", "detroit-mi"]
    },
    Component: PriceToRentRatiosByMetro
  },
  {
    slug: "hud-fair-market-rents-explained",
    meta: {
      slug: "hud-fair-market-rents-explained",
      title: "HUD Fair Market Rents: How They Are Set and How to Use Them",
      description: "What HUD's Fair Market Rents measure, how vouchers use them, Small Area FMRs by ZIP code, and how renters without a voucher can benchmark a rent.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/hud-fair-market-rents-explained.png",
      coverAlt: "Cover graphic: HUD Fair Market Rents: How They Are Set and How to Use Them (40th percentile \u00b7 recent movers)",
      topic: "housing",
      relatedCities: ["new-york-ny", "los-angeles-ca", "chicago-il", "dallas-tx", "houston-tx", "atlanta-ga"]
    },
    Component: HudFairMarketRentsExplained
  },
  {
    slug: "moving-from-california-to-texas",
    meta: {
      slug: "moving-from-california-to-texas",
      title: "Moving From California to Texas: What Really Changes",
      description: "BEA price levels and Census rents for California and Texas and four metro-to-metro moves, plus what the income tax and property tax trade means for renters and buyers.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/moving-from-california-to-texas.png",
      coverAlt: "Cover graphic: Moving From California to Texas: What Really Changes (110.7 \u2192 97.1)",
      topic: "moving",
      relatedCities: ["san-francisco-ca", "san-jose-ca", "los-angeles-ca", "austin-tx", "dallas-tx", "san-antonio-tx"]
    },
    Component: MovingFromCaliforniaToTexas
  },
  {
    slug: "new-york-vs-florida-cost-of-living",
    meta: {
      slug: "new-york-vs-florida-cost-of-living",
      title: "New York vs Florida: Miami Is Now Pricier Than New York",
      description: "Florida is still cheaper than New York statewide, but in 2024 the Miami metro's price level passed New York's for the first time. Where the savings still hold.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/new-york-vs-florida-cost-of-living.png",
      coverAlt: "Cover graphic: New York vs Florida: Miami Is Now Pricier Than New York (Miami 114.2 \u00b7 New York 112.6)",
      topic: "moving",
      relatedCities: ["new-york-ny", "miami-fl", "tampa-fl", "orlando-fl", "jacksonville-fl", "buffalo-ny"]
    },
    Component: NewYorkVsFloridaCostOfLiving
  },
  {
    slug: "cheapest-large-metros-for-renters",
    meta: {
      slug: "cheapest-large-metros-for-renters",
      title: "The Cheapest Large Metros for Renters, Measured Three Ways",
      description: "Rent level, rent in dollars and rent against income each crown a different metro. Four metros make the top 12 on all three measures.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/cheapest-large-metros-for-renters.png",
      coverAlt: "Cover graphic: The Cheapest Large Metros for Renters, Measured Three Ways (Pittsburgh \u00b7 Wichita \u00b7 Toledo \u00b7 Dayton)",
      topic: "housing",
      relatedCities: ["pittsburgh-pa", "wichita-ks", "toledo-oh", "dayton-oh", "des-moines-ia", "minneapolis-mn"]
    },
    Component: CheapestLargeMetrosForRenters
  },
  {
    slug: "salary-needed-before-relocating",
    meta: {
      slug: "salary-needed-before-relocating",
      title: "How to Calculate the Salary You Need Before You Move",
      description: "A five-step method that scales rent, other spending, savings and taxes separately, with three worked examples using BEA price levels.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/salary-needed-before-relocating.png",
      coverAlt: "Cover graphic: How to Calculate the Salary You Need Before You Move (Columbus \u2192 Denver: $104,920)",
      topic: "moving",
      relatedCities: ["columbus-oh", "denver-co", "san-francisco-ca", "sacramento-ca", "chicago-il", "indianapolis-in"]
    },
    Component: SalaryNeededBeforeRelocating
  },
  {
    slug: "utility-prices-by-state",
    meta: {
      slug: "utility-prices-by-state",
      title: "Utility Prices by State and Why They Differ So Much",
      description: "BEA's utility price levels for every state and the largest metros, what drives them, and why the price of power is not the size of your bill.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/utility-prices-by-state.png",
      coverAlt: "Cover graphic: Utility Prices by State and Why They Differ So Much (Idaho 70.4 \u00b7 Hawaii 190.2)",
      topic: "prices",
      relatedCities: ["honolulu-hi", "san-diego-ca", "boston-ma", "st-louis-mo", "boise-id", "houston-tx"]
    },
    Component: UtilityPricesByState
  },
  {
    slug: "how-to-verify-a-real-estate-agent-license",
    meta: {
      slug: "how-to-verify-a-real-estate-agent-license",
      title: "How to Check That a Real Estate Agent Is Licensed",
      description: "What a state license search shows, how to read the result, warning signs to stop at, and the official lookup for all 50 states and DC.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/how-to-verify-a-real-estate-agent-license.png",
      coverAlt: "Cover graphic: How to Check That a Real Estate Agent Is Licensed (51 official lookups)",
      topic: "help",
      relatedCities: []
    },
    Component: HowToVerifyARealEstateAgentLicense
  },
  {
    slug: "hud-approved-housing-counseling",
    meta: {
      slug: "hud-approved-housing-counseling",
      title: "HUD-Approved Housing Counseling: What It Is and When It Is Free",
      description: "What HUD-approved counselors do, when counseling is free or required, how to find a legitimate agency, and where renters are most stretched.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/hud-approved-housing-counseling.png",
      coverAlt: "Cover graphic: HUD-Approved Housing Counseling: What It Is and When It Is Free (Florida: rent takes 26.9% of income)",
      topic: "help",
      relatedCities: ["miami-fl", "cape-coral-fl", "orlando-fl", "los-angeles-ca", "las-vegas-nv", "phoenix-az"]
    },
    Component: HudApprovedHousingCounseling
  },
  {
    slug: "hidden-costs-of-moving-to-another-state",
    meta: {
      slug: "hidden-costs-of-moving-to-another-state",
      title: "The Hidden Costs of Moving to Another State",
      description: "Deposits, rent overlap, license and registration, utility deposits and part-year taxes: the costs that land around moving day, with a timeline to spread them out.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/hidden-costs-of-moving-to-another-state.png",
      coverAlt: "Cover graphic: The Hidden Costs of Moving to Another State ($4,650 before the truck is unloaded)",
      topic: "moving",
      relatedCities: ["denver-co", "austin-tx", "phoenix-az", "nashville-tn", "charlotte-nc", "raleigh-nc"]
    },
    Component: HiddenCostsOfMovingToAnotherState
  },
  {
    slug: "what-a-cost-of-living-index-can-tell-you",
    meta: {
      slug: "what-a-cost-of-living-index-can-tell-you",
      title: "What a Cost-of-Living Index Can and Cannot Tell You",
      description: "Five things BEA's regional price parities answer well and seven they cannot, each with an example from the 2024 data.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/what-a-cost-of-living-index-can-tell-you.png",
      coverAlt: "Cover graphic: What a Cost-of-Living Index Can and Cannot Tell You (Nevada 100.0 = Illinois 100.0)",
      topic: "prices",
      relatedCities: ["boston-ma", "cambridge-ma", "bridgeport-ct", "tampa-fl", "raleigh-nc", "minneapolis-mn"]
    },
    Component: WhatACostOfLivingIndexCanTellYou
  },
  {
    slug: "remote-work-lower-cost-metro-near-a-hub",
    meta: {
      slug: "remote-work-lower-cost-metro-near-a-hub",
      title: "Remote and Hybrid Workers: Cheaper Metros Near Major Hubs",
      description: "Ten high-cost hubs paired with nearby large metros, the rent savings on each move, and how to weigh them against the trips you still need to make.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/remote-work-lower-cost-metro-near-a-hub.png",
      coverAlt: "Cover graphic: Remote and Hybrid Workers: Cheaper Metros Near Major Hubs (13% to 47% lower rent levels)",
      topic: "moving",
      relatedCities: ["philadelphia-pa", "providence-ri", "baltimore-md", "sacramento-ca", "stockton-ca", "milwaukee-wi"]
    },
    Component: RemoteWorkLowerCostMetroNearAHub
  },
  {
    slug: "first-time-buyer-programs-state-housing-finance-agencies",
    meta: {
      slug: "first-time-buyer-programs-state-housing-finance-agencies",
      title: "First-Time Buyer Programs: Finding Your State Housing Finance Agency",
      description: "What state housing finance agencies offer first-time buyers, who qualifies, the conditions attached, and where home values are highest relative to income.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/insights/first-time-buyer-programs-state-housing-finance-agencies.png",
      coverAlt: "Cover graphic: First-Time Buyer Programs: Finding Your State Housing Finance Agency (Hawaii 8.4\u00d7 income \u00b7 West Virginia 2.7\u00d7)",
      topic: "help",
      relatedCities: []
    },
    Component: FirstTimeBuyerProgramsStateHousingFinanceAgencies
  }
];

export function getInsightBySlug(slug: string): InsightDefinition | undefined {
  return INSIGHTS.find((insight) => insight.slug === slug);
}


