import Link from "next/link";
import type { Route } from "next";
import { BubbleCard } from "./BubbleCard";
import { Badge } from "./ui/Badge";
import { primaryButtonClass } from "./ui/Button";

type GuideLink = { title: string; slug: string };
type CityLink = { label: string; slug: string };
type CompareLink = { label: string; href: string };

type CityInternalLinksProps = {
  kind: "city";
  stateSlug: string;
  stateName: string;
  nearbyCities: CityLink[];
  guideLinks: GuideLink[];
  compareLinks: CompareLink[];
  citySlug: string;
};

type StateInternalLinksProps = {
  kind: "state";
  stateName: string;
  topCities: CityLink[];
  guideLinks: GuideLink[];
};

type InternalLinksProps = CityInternalLinksProps | StateInternalLinksProps;

const linkCls = "text-link inline-block py-1.5 text-[15px]";

export function InternalLinks(props: InternalLinksProps) {
  if (props.kind === "city") {
    return (
      <section aria-label="Related links" className="space-y-4">
        <h2 className="section-title">Related places and guides</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <BubbleCard className="space-y-2 p-5">
            <h3 className="font-display text-base font-bold">State and local help</h3>
            <ul>
              <li>
                <Link href={`/state/${props.stateSlug}`} className={linkCls}>
                  Explore {props.stateName}
                </Link>
              </li>
              <li>
                <Link href={`/find-a-pro/#city=${encodeURIComponent(props.citySlug)}` as Route} className={linkCls}>
                  Request local help
                </Link>
              </li>
            </ul>
          </BubbleCard>

          <BubbleCard className="space-y-2 p-5">
            <h3 className="font-display text-base font-bold">Nearest cities</h3>
            <ul>
              {props.nearbyCities.slice(0, 4).map((item) => (
                <li key={item.slug}>
                  <Link href={`/city/${item.slug}`} className={linkCls}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </BubbleCard>

          <BubbleCard className="space-y-3 p-5">
            <h3 className="font-display text-base font-bold">Guides and comparisons</h3>
            <ul>
              {props.guideLinks.slice(0, 3).map((guide) => (
                <li key={guide.slug}>
                  <Link href={`/guides/${guide.slug}`} className={linkCls}>
                    {guide.title}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              {props.compareLinks.slice(0, 3).map((link) => (
                <Link key={link.href} href={link.href as Route} className="inline-block py-1 no-underline">
                  <Badge>{link.label}</Badge>
                </Link>
              ))}
            </div>
          </BubbleCard>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Related links" className="space-y-4">
      <h2 className="section-title">Continue exploring {props.stateName}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <BubbleCard className="space-y-2 p-5">
          <h3 className="font-display text-base font-bold">Large metros</h3>
          <ul>
            {props.topCities.slice(0, 6).map((city) => (
              <li key={city.slug}>
                <Link href={`/city/${city.slug}`} className={linkCls}>
                  {city.label}
                </Link>
              </li>
            ))}
          </ul>
        </BubbleCard>

        <BubbleCard className="space-y-2 p-5 md:col-span-2">
          <h3 className="font-display text-base font-bold">Guides and help</h3>
          <ul className="mb-3 grid gap-x-4 sm:grid-cols-3">
            {props.guideLinks.slice(0, 3).map((guide) => (
              <li key={guide.slug}>
                <Link href={`/guides/${guide.slug}`} className={linkCls}>
                  {guide.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/find-a-pro" className={primaryButtonClass}>
            Get local help
          </Link>
        </BubbleCard>
      </div>
    </section>
  );
}
