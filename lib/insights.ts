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

import PropertyTaxesByState from "@/content/insights/property-taxes-by-state.mdx";
import CommuteTimesByMetro from "@/content/insights/commute-times-by-metro.mdx";
import RentBurdenByStateAndMetro from "@/content/insights/rent-burden-by-state-and-metro.mdx";
import ChildcareCostsByState from "@/content/insights/childcare-costs-by-state.mdx";
import RentersInsuranceByState from "@/content/insights/renters-insurance-by-state.mdx";
import SalaryComparisonByCity from "@/content/insights/salary-comparison-by-city.mdx";
import CheapestStatesToRentIn from "@/content/insights/cheapest-states-to-rent-in.mdx";
import IsRentersInsuranceWorthIt from "@/content/insights/is-renters-insurance-worth-it.mdx";
/**
 * Original articles, each built on RentX data and checked with scripts/check-duplicates.ts.
 * Set to false to hide the section if an article ever fails the duplicate check.
 */
export const INSIGHTS_PUBLISHED = true;

export type InsightMeta = {
  slug: string;
  title: string;
  /** Shorter <title> for search results when the headline is over 60 characters. */
  seoTitle?: string;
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
  /** One or two figures taken from the article text, shown as callouts under the hero. */
  keyNumbers?: { value: string; label: string }[];
  /** Short FAQ shown after the article, with FAQPage structured data. */
  faq?: { question: string; answer: string }[];
  /** A data table the article publishes in full; rendered as schema.org Dataset. */
  dataset?: { name: string; description: string; temporalCoverage: string; sourceName: string; sourceUrl: string; filePath: string };
};

export type InsightDefinition = {
  slug: string;
  meta: InsightMeta;
  Component: (props: Record<string, unknown>) => JSX.Element;
};

const INSIGHT_LIST: InsightDefinition[] = [
  {
    slug: "salary-comparison-by-city",
    meta: {
      slug: "salary-comparison-by-city",
      title: "Salary Comparison by City: What Your Pay Is Really Worth in 30 Major Metros (2025 Data)",
      seoTitle: "Salary Comparison by City: 30 Major Metros (2025 Data)",
      description: "See what your salary is worth in another city. Free calculator and table for the 30 largest US metros, using official BEA price data for 2025.",
      date: "2026-12-22",
      updatedAt: "2026-12-23",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-salary-comparison-by-city.jpg",
      coverAlt: "Cover: Salary Comparison by City",
      topic: "prices",
      relatedCities: ["san-francisco-ca", "austin-tx", "new-york-ny", "seattle-wa", "st-louis-mo"],
      keyNumbers: [{"value": "93.6 to 116.5", "label": "Range of overall price levels across the 30 largest metros, 2025 (US = 100)"}, {"value": "24.5%", "label": "Raise needed to keep the same buying power moving from St. Louis to San Francisco"}],
      faq: [{"question": "How do I compare salaries between cities?", "answer": "Multiply your salary by the price level of the new metro divided by the price level of your current one, using BEA's Regional Price Parities. For example, $100,000 in San Francisco (116.5) has about the same buying power as $83,519 in Austin (97.3), before taxes."}, {"question": "What is a $100,000 salary in New York worth in Atlanta?", "answer": "About $87,786 in Atlanta buys what $100,000 buys in the New York metro, based on BEA price levels of 99.9 and 113.8 for 2025. If you keep the full $100,000 and move, your buying power rises by about 14% before taxes."}, {"question": "Is my salary good for the city I live in?", "answer": "Divide your salary by the metro's price level and multiply by 100 to see it in national-average dollars. $80,000 in Denver (105.2) is worth about $76,046. Then compare it with local household income, and check that rent takes no more than about 30% of your gross pay."}, {"question": "What is a cost of living adjustment?", "answer": "It is a change in pay meant to protect buying power. It can follow prices over time, like the yearly increase in Social Security benefits, or differences between places, when an employer changes pay after a move. This article covers the second kind."}, {"question": "Which large US metro has the lowest cost of living?", "answer": "Among the 30 largest metros, St. Louis has the lowest overall price level, 93.6 in BEA's 2025 data, or 6.4% below the national average. San Antonio (94.0) and Cincinnati (94.7) follow. San Francisco is the most expensive at 116.5."}, {"question": "Does the salary calculator include taxes?", "answer": "No. Regional Price Parities compare the prices of goods, services and rent, so income taxes are not included. Compare take-home pay separately, using each state's published tax rules or a paycheck calculator."}],
      dataset: {
        name: "Regional Price Parities for the 30 largest US metropolitan areas, 2025",
        description: "Overall and rent price levels (US = 100) for the 30 largest US metropolitan areas in 2025, extracted from the Bureau of Economic Analysis Regional Price Parities and used to compare salaries between cities.",
        temporalCoverage: "2025",
        sourceName: "U.S. Bureau of Economic Analysis",
        sourceUrl: "https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area",
        filePath: "/data/bea-rpp-30-metros.json"
      }
    },
    Component: SalaryComparisonByCity
  },
  {
    slug: "property-taxes-by-state",
    meta: {
      slug: "property-taxes-by-state",
      title: "Property Taxes by State: What Homeowners Actually Pay",
      seoTitle: "Property Taxes by State (2026): U.S. Rates Compared",
      description: "Median property tax bill and rate in every state: from $788 in Alabama to $9,590 in New Jersey, against $3,119 for the US (Census 2020–2024).",
      date: "2026-12-01",
      updatedAt: "2026-12-23",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-property-taxes-by-state.jpg",
      coverAlt: "Cover: Property Taxes by State: What Homeowners Actually Pay",
      topic: "housing",
      relatedCities: ["chicago-il", "austin-tx", "houston-tx", "denver-co", "new-york-ny", "los-angeles-ca"],
      keyNumbers: [{"value": "$9,590", "label": "New Jersey's median property tax bill, the highest of any state"}, {"value": "$788", "label": "Alabama's median bill, the lowest"}],
      faq: [{"question": "Which state has the highest property taxes?", "answer": "By the median bill, New Jersey: owners report paying a median $9,590 a year, about 2.11% of the median home value of $454,400 (Census ACS 2020–2024). Illinois has the second-highest ratio, 2.01%."}, {"question": "Which state has the lowest property taxes?", "answer": "Alabama has the smallest median bill, $788 a year. Hawaii has the lowest bill relative to home value, about 0.27%, but its median bill is $2,239 because homes there are expensive."}, {"question": "How do I estimate the property tax on a home I want to buy?", "answer": "Multiply the price by the local tax-to-value ratio for a first estimate, then ask the county assessor or treasurer for the current bill on that parcel and check whether a sale triggers reassessment. Apply for any homestead exemption you qualify for."}]
    },
    Component: PropertyTaxesByState
  },
  {
    slug: "commute-times-by-metro",
    meta: {
      slug: "commute-times-by-metro",
      title: "How Long Americans Commute, Metro by Metro, and What It Costs",
      seoTitle: "Commute Times by Metro and What They Cost",
      description: "Average one-way commute for the 101 largest metros from Census data, turned into hours and dollars with the 2026 IRS mileage rate.",
      date: "2026-12-01",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-commute-times-by-metro.jpg",
      coverAlt: "Cover: How Long Americans Commute, Metro by Metro, and What It Costs",
      topic: "moving",
      relatedCities: ["new-york-ny", "wichita-ks", "stockton-ca", "san-francisco-ca", "riverside-ca", "los-angeles-ca"],
      keyNumbers: [{"value": "26.4 min", "label": "Average one-way commute in the US"}, {"value": "130 hours", "label": "Yearly gap between the longest and shortest metro commutes"}],
      faq: [{"question": "Which metro has the longest commute?", "answer": "Among the 101 large metros RentX covers, New York has the longest average one-way commute, 35.6 minutes, followed by Stockton (34.1) and Riverside (33.2), according to Census ACS 2020–2024 data."}, {"question": "How much does a commute cost a year?", "answer": "At the IRS business rate of 76 cents a mile for July–December 2026, a 15-mile drive each way for 250 workdays costs about $5,700 a year. Each minute of one-way commuting adds about 8.3 hours a year."}, {"question": "Can I deduct my commute on my taxes?", "answer": "No. The IRS treats travel between home and a regular workplace as a personal expense, as Publication 463 explains. RentX uses the IRS mileage rate only as an estimate of what driving a mile really costs."}]
    },
    Component: CommuteTimesByMetro
  },
  {
    slug: "rent-burden-by-state-and-metro",
    meta: {
      slug: "rent-burden-by-state-and-metro",
      title: "Rent Burden: Where Renters Spend 30% or More of Income",
      description: "51.1% of US renters pay 30% or more of income on rent. The share for every state and the largest metros, from Census ACS 2020\u20132024.",
      date: "2026-12-01",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-rent-burden-by-state-and-metro.jpg",
      coverAlt: "Cover: Rent Burden: Where Renters Spend 30% or More of Income",
      topic: "housing",
      relatedCities: ["miami-fl", "orlando-fl", "fayetteville-ar", "wichita-ks", "san-jose-ca", "san-francisco-ca"],
      keyNumbers: [{"value": "51.1%", "label": "US renter households paying 30% or more of income on rent"}, {"value": "64.2%", "label": "The share in the Miami metro, the highest of any large metro"}],
      faq: [{"question": "What does rent burdened mean?", "answer": "A household is considered cost-burdened when it spends more than 30% of its income on housing, and severely cost-burdened above 50%. For renters the Census measures gross rent, which includes utilities the tenant pays."}, {"question": "Which state has the highest share of rent-burdened renters?", "answer": "Florida: 60.1% of renter households pay 30% or more of their income on gross rent and 31.3% pay half or more (Census ACS 2020–2024). North Dakota has the lowest share, 38.9%."}, {"question": "How much income do I need for a given rent?", "answer": "Multiply the monthly rent by 40. That gives the yearly income at which the rent equals 30% of pay: about $60,000 for a $1,500 apartment and $100,000 for a $2,500 one."}]
    },
    Component: RentBurdenByStateAndMetro
  },
  {
    slug: "childcare-costs-by-state",
    meta: {
      slug: "childcare-costs-by-state",
      title: "Childcare Costs by State: What Families Should Budget",
      description: "Median full-time childcare prices by state from the Department of Labor, measured against family income and rent, with a two-child worked example.",
      date: "2026-12-01",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-childcare-costs-by-state.jpg",
      coverAlt: "Cover: Childcare Costs by State: What Families Should Budget",
      topic: "prices",
      relatedCities: ["new-york-ny", "minneapolis-mn", "boston-ma", "jackson-ms", "houston-tx", "los-angeles-ca"],
      keyNumbers: [{"value": "19.1%", "label": "Share of median family income for center infant care in New York"}, {"value": "46 of 47", "label": "States where infant center care is above the 7% affordability benchmark"}],
      faq: [{"question": "Which state has the most expensive childcare?", "answer": "In Department of Labor estimates in 2023 dollars, Massachusetts has the highest median price for full-time infant care in a center, $23,191 a year. Relative to income, New York is highest at 19.1% of median family income."}, {"question": "What is considered affordable childcare?", "answer": "The federal benchmark is 7% of family income; the 2024 Child Care and Development Fund rule caps co-payments for families in the subsidy program at that level. Center-based infant care exceeds 7% of median family income in 46 of 47 states with data."}, {"question": "How current are these childcare prices?", "answer": "The National Database of Childcare Prices uses state market-rate surveys from 2016–2018, converted into 2023 dollars with the childcare consumer price index. Use them to compare states, and call local providers for current prices."}]
    },
    Component: ChildcareCostsByState
  },
  {
    slug: "renters-insurance-by-state",
    meta: {
      slug: "renters-insurance-by-state",
      title: "Renters Insurance Cost by State: Averages, Coverage and Requirements",
      seoTitle: "Renters Insurance Cost by State (2023 NAIC Data)",
      description: "Renters insurance averaged $173 a year ($14.42 a month) in 2023, per NAIC. Every state ranked, whether it's required and how to pay less.",
      date: "2026-12-01",
      updatedAt: "2026-12-23",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-renters-insurance-by-state.jpg",
      coverAlt: "Cover: Renters Insurance: What It Covers and What It Costs by State",
      topic: "moving",
      relatedCities: ["new-orleans-la", "jackson-ms", "oklahoma-city-ok", "houston-tx", "miami-fl", "minneapolis-mn"],
      keyNumbers: [{"value": "$173", "label": "Average US renters insurance premium per year, 2023 (NAIC)"}, {"value": "$14.42", "label": "Per month: the annual average divided by 12"}],
      faq: [{"question": "How much does renters insurance cost per month?", "answer": "The US average renters (HO-4) premium was $173 a year for policies written in 2023, which is $14.42 a month when divided by 12, according to the NAIC. It is the latest year the NAIC has published."}, {"question": "What is the average cost of renters insurance in 2026?", "answer": "No official 2026 average exists yet. The latest NAIC figures cover 2023: $173 a year on average. Prices quoted today are likely to be somewhat higher, so use the 2023 averages to compare states rather than as a quote."}, {"question": "Which states have the cheapest and most expensive renters insurance?", "answer": "In 2023 South Dakota had the lowest average premium, $125 a year, followed by North Dakota ($127) and Wisconsin ($133). Mississippi was highest at $263, followed by Louisiana ($250), Oklahoma ($220) and Alabama ($219)."}, {"question": "Do any states require renters insurance?", "answer": "We did not find any state that requires tenants to buy renters insurance by law. It is usually a lease requirement: Ohio's insurance department says state law does not mandate it, and the NAIC notes that some landlords and companies may require it. Read your lease, and ask your state's insurance department if you are unsure. The landlord's own policy does not cover your belongings."}, {"question": "How much renters insurance coverage do I need?", "answer": "Estimate what it would cost to replace everything you own at today's prices. The most common choice in 2023 was $20,000 to $24,999 of coverage, with an average premium of $156 a year; about three in four policies were under $35,000."}, {"question": "How much is renters insurance in Arizona?", "answer": "Arizona's average renters premium was $166 a year in 2023, or $13.83 a month, slightly below the US average of $173. It ranked 26th of 51, counting from the cheapest."}, {"question": "Does renters insurance cover floods?", "answer": "No. Standard renters policies exclude flood damage. Renters can buy contents coverage through FEMA's National Flood Insurance Program or from private flood insurers."}],
      dataset: {
        name: "Average renters insurance (HO-4) premium by state, 2023",
        description: "Average annual renters insurance premium for every US state and the District of Columbia, with the monthly equivalent and a rank from cheapest to most expensive, extracted from Table 5 of the NAIC homeowners insurance report (data for 2023).",
        temporalCoverage: "2023",
        sourceName: "National Association of Insurance Commissioners (NAIC)",
        sourceUrl: "https://content.naic.org/sites/default/files/publication-hmr-zu-homeowners-report.pdf",
        filePath: "/data/naic-ho4.json"
      }
    },
    Component: RentersInsuranceByState
  },
  {
    slug: "cheapest-states-to-rent-in",
    meta: {
      slug: "cheapest-states-to-rent-in",
      title: "The Cheapest States to Rent In: Median Rent in Every State",
      seoTitle: "Cheapest States to Rent In (2026): Rent in Every State",
      description: "West Virginia has the lowest median rent, $872 a month, against $1,413 for the US (Census ACS 2020–2024). Every state ranked, with rent as a share of income.",
      date: "2026-12-15",
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-cheapest-states-to-rent-in.jpg",
      coverAlt: "Cover: The Cheapest States to Rent In",
      topic: "housing",
      relatedCities: ["little-rock-ar", "oklahoma-city-ok", "jackson-ms", "birmingham-al", "los-angeles-ca", "san-francisco-ca"],
      keyNumbers: [{"value": "$872", "label": "Median gross rent in West Virginia, the lowest of any state"}, {"value": "$2,036", "label": "Median gross rent in California, the highest"}],
      faq: [{"question": "What is the cheapest state to rent in?", "answer": "West Virginia. Its median gross rent is $872 a month, against $1,413 for the US, in Census ACS estimates for 2020–2024. It also has the lowest BEA rents price level of any state, 54.4 (US = 100) in 2025."}, {"question": "What is the most expensive state to rent in?", "answer": "California, with a median gross rent of $2,036 a month, followed by Hawaii ($1,971) and the District of Columbia ($1,954). On BEA's 2025 rents index, DC (155.7) and California (153.8) are the most expensive."}, {"question": "Which state has the most affordable rent relative to income?", "answer": "North Dakota. Its renters spend a median of 25.0% of household income on gross rent, the lowest share of any state, and 38.9% pay 30% or more. The US median share is 30.6%."}, {"question": "How much do I need to earn to afford rent?", "answer": "Under the common 30% rule, multiply the monthly rent by 40. At the US median rent of $1,413 that is about $56,500 a year; at West Virginia's $872 it is about $34,900, and at California's $2,036 about $81,400."}, {"question": "Why is rent cheap in some states but still hard to afford?", "answer": "Affordability depends on income as well as rent. Mississippi has the joint fourth-lowest median rent, but its renters spend a median of 30.7% of income on it, slightly more than the US figure, because incomes there are lower."}]
    },
    Component: CheapestStatesToRentIn
  },
  {
    slug: "is-renters-insurance-worth-it",
    meta: {
      slug: "is-renters-insurance-worth-it",
      title: "Is Renters Insurance Worth It? How to Decide, With the Numbers",
      seoTitle: "Is Renters Insurance Worth It? (2023 NAIC Data)",
      description: "Renters insurance averaged $173 a year in 2023 (NAIC). A four-step way to decide if it is worth it for you, with coverage costs and a worked example.",
      date: "2026-12-15",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-is-renters-insurance-worth-it.jpg",
      coverAlt: "Cover: Is Renters Insurance Worth It?",
      topic: "housing",
      relatedCities: ["jackson-ms", "new-orleans-la", "los-angeles-ca", "new-york-ny"],
      keyNumbers: [{"value": "$173", "label": "Average US renters insurance premium per year, 2023 (NAIC)"}, {"value": "$156", "label": "Average premium for the most common coverage band, $20,000 to $24,999"}],
      faq: [{"question": "Is renters insurance worth it?", "answer": "For most renters, yes, if they could not replace their belongings from savings or pay a liability claim themselves. The US average was $173 a year in 2023 (NAIC), about $14.42 a month. The case is weaker for people who own little and have savings to cover a loss."}, {"question": "How much renters insurance coverage do I need?", "answer": "Enough to replace what you own. List your belongings and price them at today's cost. In 2023 the most common coverage band was $20,000 to $24,999, with an average premium of $156 a year; premiums rise much more slowly than coverage."}, {"question": "Does renters insurance cover my roommate?", "answer": "Usually not, unless the roommate is named on the policy. Each roommate typically needs a policy of their own, or must be added by the insurer. Check with the insurer before relying on a shared policy."}, {"question": "Does the landlord's insurance cover my belongings?", "answer": "No. New York's Department of Financial Services explains that the landlord's insurance will not protect a tenant or their belongings; it covers the building."}, {"question": "Is renters insurance worth it if I don't own much?", "answer": "Possibly, because of the liability coverage. A policy also pays if you are responsible for injuring someone or damaging their property, a risk unrelated to how much you own."}]
    },
    Component: IsRentersInsuranceWorthIt
  },
  {
    slug: "most-and-least-expensive-states-2024",
    meta: {
      slug: "most-and-least-expensive-states-2024",
      title: "The Most and Least Expensive States (2025 Data)",
      description: "All 50 states and DC ranked by BEA's 2025 price levels, why rent drives most of the gap, and how to turn the index into a dollar budget.",
      date: "2026-11-30",
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-most-and-least-expensive-states-2024.jpg",
      coverAlt: "Cover graphic: The Most and Least Expensive States (2025 Data) (Arkansas 86.1 \u00b7 California 111.3)",
      topic: "prices",
      relatedCities: ["little-rock-ar", "jackson-ms", "los-angeles-ca", "honolulu-hi", "washington-dc", "miami-fl"],
      keyNumbers: [{ value: "86.1", label: "Arkansas, the least expensive state (US = 100)" }, { value: "111.3", label: "California, the most expensive state" }],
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
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-where-income-goes-furthest.jpg",
      coverAlt: "Cover graphic: Where a Typical Income Goes Furthest (DC $101,169 \u00b7 Mississippi $64,144)",
      topic: "prices",
      relatedCities: ["san-jose-ca", "raleigh-nc", "provo-ut", "miami-fl", "mcallen-tx", "boston-ma"],
      keyNumbers: [{ value: "$101,169", label: "DC's median household income after adjusting for prices" }, { value: "$64,144", label: "Mississippi's, the lowest of any state" }],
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
      coverImage: "/images/og/insight-price-to-rent-ratios-by-metro.jpg",
      coverAlt: "Cover graphic: Rent or Buy? Price-to-Rent Ratios in 100 Metros (McAllen 12.3 \u00b7 San Jose 42.5)",
      topic: "housing",
      relatedCities: ["mcallen-tx", "syracuse-ny", "cleveland-oh", "austin-tx", "san-jose-ca", "detroit-mi"],
      keyNumbers: [{ value: "12.3", label: "McAllen's price-to-rent ratio, the lowest large metro" }, { value: "42.5", label: "San Jose's, the highest" }],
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
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-hud-fair-market-rents-explained.jpg",
      coverAlt: "Cover graphic: HUD Fair Market Rents: How They Are Set and How to Use Them (40th percentile \u00b7 recent movers)",
      topic: "housing",
      relatedCities: ["new-york-ny", "los-angeles-ca", "chicago-il", "dallas-tx", "houston-tx", "atlanta-ga"],
      keyNumbers: [{ value: "40th", label: "percentile of recent movers' gross rents: HUD's FMR standard" }, { value: "$1,413", label: "US median gross rent (Census ACS 2020\u20132024)" }],
    },
    Component: HudFairMarketRentsExplained
  },
  {
    slug: "moving-from-california-to-texas",
    meta: {
      slug: "moving-from-california-to-texas",
      title: "Moving From California to Texas: What Really Changes",
      description: "BEA price levels and Census rents for California and Texas, four metro-to-metro moves, and the income tax versus property tax trade-off.",
      date: "2026-11-30",
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-moving-from-california-to-texas.jpg",
      coverAlt: "Cover graphic: Moving From California to Texas: What Really Changes (111.3 \u2192 96.7)",
      topic: "moving",
      relatedCities: ["san-francisco-ca", "san-jose-ca", "los-angeles-ca", "austin-tx", "dallas-tx", "san-antonio-tx"],
      keyNumbers: [{ value: "13.1%", label: "lower prices in Texas than California (BEA 2025)" }, { value: "$633", label: "a month lower median rent in Texas" }],
    },
    Component: MovingFromCaliforniaToTexas
  },
  {
    slug: "new-york-vs-florida-cost-of-living",
    meta: {
      slug: "new-york-vs-florida-cost-of-living",
      title: "New York vs Florida: Is Miami Cheaper Than New York?",
      description: "Florida is cheaper than New York statewide, but Miami's prices are now close to New York's and its rents are higher. Where the savings still hold.",
      date: "2026-11-30",
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-new-york-vs-florida-cost-of-living.jpg",
      coverAlt: "Cover graphic: New York vs Florida: Is Miami Cheaper Than New York? (Miami 112.3 \u00b7 New York 113.8)",
      topic: "moving",
      relatedCities: ["new-york-ny", "miami-fl", "tampa-fl", "orlando-fl", "jacksonville-fl", "buffalo-ny"],
      keyNumbers: [{ value: "112.3", label: "Miami metro price level in 2025" }, { value: "113.8", label: "New York metro price level in 2025" }],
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
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-cheapest-large-metros-for-renters.jpg",
      coverAlt: "Cover graphic: The Cheapest Large Metros for Renters, Measured Three Ways (Pittsburgh \u00b7 Wichita \u00b7 Toledo \u00b7 Dayton)",
      topic: "housing",
      relatedCities: ["pittsburgh-pa", "wichita-ks", "toledo-oh", "dayton-oh", "des-moines-ia", "minneapolis-mn"],
      keyNumbers: [{ value: "16.1%", label: "Des Moines: lowest rent-to-income ratio of large metros" }, { value: "$939", label: "Toledo: lowest median rent of large metros" }],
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
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-salary-needed-before-relocating.jpg",
      coverAlt: "Cover graphic: How to Calculate the Salary You Need Before You Move (Columbus \u2192 Denver: $105,075)",
      topic: "moving",
      relatedCities: ["columbus-oh", "denver-co", "san-francisco-ca", "sacramento-ca", "chicago-il", "indianapolis-in"],
      keyNumbers: [{ value: "$105,075", label: "salary needed in Denver to match $85,000 in Columbus (worked example)" }, { value: "$10,750", label: "more than the one-line formula suggests" }],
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
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-utility-prices-by-state.jpg",
      coverAlt: "Cover graphic: Utility Prices by State and Why They Differ So Much (Idaho 66.1 \u00b7 Hawaii 170.6)",
      topic: "prices",
      relatedCities: ["honolulu-hi", "san-diego-ca", "boston-ma", "st-louis-mo", "boise-id", "houston-tx"],
      keyNumbers: [{ value: "170.6", label: "Hawaii's utility price level, the highest" }, { value: "66.1", label: "Idaho's, the lowest" }],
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
      coverImage: "/images/og/insight-how-to-verify-a-real-estate-agent-license.jpg",
      coverAlt: "Cover graphic: How to Check That a Real Estate Agent Is Licensed (51 official lookups)",
      topic: "help",
      relatedCities: [],
      keyNumbers: [{ value: "51", label: "official state and DC license lookups" }, { value: "$332,700", label: "US median home value (Census ACS 2020\u20132024)" }],
    },
    Component: HowToVerifyARealEstateAgentLicense
  },
  {
    slug: "hud-approved-housing-counseling",
    meta: {
      slug: "hud-approved-housing-counseling",
      title: "HUD-Approved Housing Counseling: What It Is and When It Is Free",
      seoTitle: "HUD-Approved Housing Counseling: When It Is Free",
      description: "What HUD-approved counselors do, when counseling is free or required, how to find a legitimate agency, and where renters are most stretched.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-hud-approved-housing-counseling.jpg",
      coverAlt: "Cover graphic: HUD-Approved Housing Counseling: What It Is and When It Is Free (Florida: rent takes 26.9% of income)",
      topic: "help",
      relatedCities: ["miami-fl", "cape-coral-fl", "orlando-fl", "los-angeles-ca", "las-vegas-nv", "phoenix-az"],
      keyNumbers: [{ value: "26.9%", label: "of median income goes on median rent in Florida" }, { value: "29.3%", label: "in the Miami metro" }],
    },
    Component: HudApprovedHousingCounseling
  },
  {
    slug: "hidden-costs-of-moving-to-another-state",
    meta: {
      slug: "hidden-costs-of-moving-to-another-state",
      title: "The Hidden Costs of Moving to Another State",
      seoTitle: "Cost of Moving to Another State: The Hidden Costs",
      description: "Deposits, rent overlap, license and registration, utility deposits and part-year taxes: the costs that land around moving day, with a timeline to spread them out.",
      date: "2026-11-30",
      updatedAt: "2026-12-23",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-hidden-costs-of-moving-to-another-state.jpg",
      coverAlt: "Cover graphic: The Hidden Costs of Moving to Another State ($4,650 before the truck is unloaded)",
      topic: "moving",
      relatedCities: ["denver-co", "austin-tx", "phoenix-az", "nashville-tn", "charlotte-nc", "raleigh-nc"],
      keyNumbers: [{ value: "$1,874", label: "median gross rent in the Denver metro" }, { value: "2 months", label: "of new rent to include in a moving budget, as a starting rule" }],
    },
    Component: HiddenCostsOfMovingToAnotherState
  },
  {
    slug: "what-a-cost-of-living-index-can-tell-you",
    meta: {
      slug: "what-a-cost-of-living-index-can-tell-you",
      title: "What a Cost-of-Living Index Can and Cannot Tell You",
      description: "Five things BEA's regional price parities answer well and seven they cannot, each with an example from the 2025 data.",
      date: "2026-11-30",
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-what-a-cost-of-living-index-can-tell-you.jpg",
      coverAlt: "Cover graphic: What a Cost-of-Living Index Can and Cannot Tell You (Alaska 104.0 = Maryland 104.0)",
      topic: "prices",
      relatedCities: ["boston-ma", "cambridge-ma", "bridgeport-ct", "tampa-fl", "raleigh-nc", "minneapolis-mn"],
      keyNumbers: [{ value: "104.0", label: "Alaska and Maryland share the same price level" }, { value: "120.8 vs 94.3", label: "but very different rent levels" }],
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
      updatedAt: "2026-12-22",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-remote-work-lower-cost-metro-near-a-hub.jpg",
      coverAlt: "Cover graphic: Remote and Hybrid Workers: Cheaper Metros Near Major Hubs (13% to 47% lower rent levels)",
      topic: "moving",
      relatedCities: ["philadelphia-pa", "providence-ri", "baltimore-md", "sacramento-ca", "stockton-ca", "milwaukee-wi"],
      keyNumbers: [{ value: "47%", label: "lower rent level from Los Angeles to Bakersfield" }, { value: "13%", label: "lower from Chicago to Milwaukee" }],
    },
    Component: RemoteWorkLowerCostMetroNearAHub
  },
  {
    slug: "first-time-buyer-programs-state-housing-finance-agencies",
    meta: {
      slug: "first-time-buyer-programs-state-housing-finance-agencies",
      title: "First-Time Buyer Programs: Finding Your State Housing Finance Agency",
      seoTitle: "First-Time Buyer Programs by State Housing Agency",
      description: "What state housing finance agencies offer first-time buyers, who qualifies, the conditions attached, and where home values are highest relative to income.",
      date: "2026-11-30",
      author: "Shahid Saleem",
      coverImage: "/images/og/insight-first-time-buyer-programs-state-housing-finance-agencies.jpg",
      coverAlt: "Cover graphic: First-Time Buyer Programs: Finding Your State Housing Finance Agency (Hawaii 8.4\u00d7 income \u00b7 West Virginia 2.7\u00d7)",
      topic: "help",
      relatedCities: [],
      keyNumbers: [{ value: "8.4\u00d7", label: "Hawaii's median home value relative to median income" }, { value: "2.7\u00d7", label: "West Virginia's" }],
    },
    Component: FirstTimeBuyerProgramsStateHousingFinanceAgencies
  }
];

/** Publish date of an article: publishedAt when set, otherwise date. */
export const insightPublished = (m: InsightMeta) => m.publishedAt ?? m.date;

/**
 * Every article, newest first: publish date descending, then last update descending (an article never
 * updated counts as updated on its publish date), then title A–Z. All lists (insights index and its tabs,
 * homepage, related articles, next article, sitemap) read this order.
 */
export const INSIGHTS: InsightDefinition[] = [...INSIGHT_LIST].sort((a, b) => {
  const pa = insightPublished(a.meta);
  const pb = insightPublished(b.meta);
  if (pa !== pb) return pa < pb ? 1 : -1;
  const ua = a.meta.updatedAt ?? pa;
  const ub = b.meta.updatedAt ?? pb;
  if (ua !== ub) return ua < ub ? 1 : -1;
  return a.meta.title.localeCompare(b.meta.title);
});

export function getInsightBySlug(slug: string): InsightDefinition | undefined {
  return INSIGHTS.find((insight) => insight.slug === slug);
}


