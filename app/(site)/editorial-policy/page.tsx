import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { LEGAL_UPDATED, LegalPage, LegalSection, SUPPORT_EMAIL } from "@/components/LegalPage";

export const metadata: Metadata = buildMetadata({
  title: "Editorial Policy",
  description: "How RentX articles are researched, sourced, fact-checked, updated and corrected, and why advertisers have no say in what we publish.",
  path: "/editorial-policy/"
});

export default function EditorialPolicyPage() {
  return (
    <LegalPage
      title="Editorial Policy"
      lead="How RentX chooses topics, researches and checks every figure, keeps pages current and corrects mistakes."
      lastUpdated={LEGAL_UPDATED}
    >
      <LegalSection title="Who writes RentX">
        <p>
          Articles and guides are researched and written by{" "}
          <Link className="text-link" href="/author/shahid-saleem">Shahid Saleem</Link>, who also maintains the data. Every
          article carries the author&apos;s name, the date it was first published and the date of its last substantive
          update. RentX does not publish under invented names, and it does not publish reviews, testimonials or ratings of
          businesses.
        </p>
      </LegalSection>

      <LegalSection title="Where the numbers come from">
        <p>
          Place data comes from primary federal sources only: the U.S. Bureau of Economic Analysis Regional Price
          Parities (price levels, US = 100) and the Census Bureau American Community Survey 5-year estimates (rents, home
          values, incomes, real estate taxes, commute times, rent burden and household size). The agency files are
          stored in the project unchanged and converted by a script, so no figure is typed in by hand. Every table and
          chart names its source and year, and the <Link className="text-link" href="/methodology">methodology page</Link>{" "}
          gives each formula.
        </p>
        <p>
          If a figure is not published by a named public source, or cannot be calculated from one, it does not appear on
          RentX. We do not estimate missing values.
        </p>
      </LegalSection>

      <LegalSection title="How articles are researched and checked">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Each article answers one specific question that is not already covered by another RentX page.</li>
          <li>Facts come from the agency that publishes them (for example BEA, the Census Bureau, HUD, the IRS or a state agency), and each one is linked.</li>
          <li>Tables are generated from RentX&apos;s own copy of the data, so the text and the tables use the same numbers.</li>
          <li>Before publishing, every figure in the text is checked against the data files, and worked examples are recalculated.</li>
          <li>A duplicate check compares every pair of articles and guides sentence by sentence; each pair must overlap by less than 5%.</li>
          <li>Years are always stated, so older figures are labelled as such rather than presented as current.</li>
        </ol>
      </LegalSection>

      <LegalSection title="Updates">
        <p>
          When BEA or the Census Bureau releases new data, the place pages are rebuilt from the new files and articles
          that quote the old figures are reviewed. An article&apos;s &ldquo;Updated&rdquo; date changes only when its
          content changes, not for spelling fixes or design changes.
        </p>
      </LegalSection>

      <LegalSection title="Independence from advertising">
        <p>
          RentX is paid for by Google AdSense. Google chooses the ads; advertisers never see articles before publication
          and have no influence over topics, rankings or conclusions. RentX takes no payments from agents, brokers,
          lenders or moving companies and has no affiliate links. See the{" "}
          <Link className="text-link" href="/advertising-disclosure">Advertising Disclosure</Link>.
        </p>
      </LegalSection>

      <LegalSection title="Corrections policy">
        <p>
          If you think something is wrong, email{" "}
          <a className="text-link" href={`mailto:${SUPPORT_EMAIL}?subject=Data%20correction`}>{SUPPORT_EMAIL}</a> or use
          the <Link className="text-link" href="/contact">contact form</Link> with the page address and what you expected
          to see. We check the claim against the original source and reply. Confirmed errors are fixed on the page; when a
          correction changes a conclusion or a key number, we add a short note at the end of the article saying what
          changed and when.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
