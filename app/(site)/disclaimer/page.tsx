import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { LATEST_RPP_YEAR, ACS_PERIOD } from "@/lib/data";
import { LEGAL_UPDATED, LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = buildMetadata({
  title: "Disclaimer",
  description: "RentX figures are estimates from BEA and Census data with set years and limits. They are not professional advice. Read this before relying on them.",
  path: "/disclaimer/"
});

export default function DisclaimerPage() {
  return (
    <>
      <NoAds />
    <LegalPage
      title="Disclaimer"
      lead="RentX publishes information for research and education. Read this before you rely on any figure for a decision."
      lastUpdated={LEGAL_UPDATED}
    >
      <LegalSection title="Estimates, not quotes">
        <p>
          Every number on RentX describes an average or median for a whole state, metro area or city. Your own costs
          depend on the neighborhood, the size and age of the home, your household, your habits and the prices on the
          day you sign. Budget and salary translations are planning estimates: they do not include income, sales or
          property taxes unless a page says so.
        </p>
      </LegalSection>

      <LegalSection title="Data sources and years">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Price levels: U.S. Bureau of Economic Analysis, Regional Price Parities, {LATEST_RPP_YEAR} (released in
            2026). They compare prices between places in the same year; they are not an inflation rate.
          </li>
          <li>
            Rents, home values, incomes, real estate taxes, commute times, rent burden and household size: Census Bureau
            American Community Survey 5-year estimates, {ACS_PERIOD}, in {ACS_PERIOD.slice(-4)} dollars. Five-year estimates
            pool responses over that whole period and carry margins of error.
          </li>
          <li>Population: Census Bureau Vintage 2024 estimates.</li>
        </ul>
        <p>
          Articles name their own sources and years where they use other data. Market rents for vacant units today are
          often higher than the survey medians, which include long-term tenants. The{" "}
          <Link className="text-link" href="/methodology">methodology page</Link> explains every formula.
        </p>
      </LegalSection>

      <LegalSection title="Not professional advice">
        <p>
          Nothing on RentX is financial, investment, legal, tax or real-estate advice. RentX is not a broker, lender or
          adviser and has no business relationship with any agent. Before signing a lease, buying a home or accepting a
          job offer, check current prices yourself and talk to a qualified, licensed professional.
        </p>
      </LegalSection>

      <LegalSection title="External links">
        <p>
          Links to government agencies, Google Maps and other websites are provided for convenience. We check them
          regularly, but agencies move pages and we cannot guarantee that a linked site is current, available or
          accurate. We are not responsible for content on sites we do not run.
        </p>
      </LegalSection>

      <LegalSection title="Errors and corrections">
        <p>
          If you find a mistake, tell us through the <Link className="text-link" href="/contact">contact page</Link>. We
          check every report against the source and correct the page; see our{" "}
          <Link className="text-link" href="/editorial-policy">Editorial Policy</Link>. Use of the site is also subject
          to our <Link className="text-link" href="/terms">Terms and Conditions</Link>.
        </p>
      </LegalSection>
    </LegalPage>
    </>
  );
}
