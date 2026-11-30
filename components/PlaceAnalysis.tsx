import Link from "next/link";
import type { Route } from "next";
import type { NarrativeSection } from "@/lib/placeNarrative";
import { SourceNote } from "./SourceNote";

type PlaceAnalysisProps = {
  title: string;
  intro: string;
  sections: NarrativeSection[];
};

/** The data-driven write-up on city and state pages. Every sentence is built from that place's figures. */
export function PlaceAnalysis({ title, intro, sections }: PlaceAnalysisProps) {
  return (
    <section aria-labelledby="analysis-heading" className="border-t border-line pt-12">
      <div className="max-w-prose">
        <h2 id="analysis-heading" className="section-title">
          {title}
        </h2>
        <p className="mt-4 font-serif text-[1.075rem] leading-[1.8] text-ink/85">{intro}</p>
        <div className="mt-8 space-y-9">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={`a-${section.id}`}>
              <h3 id={`a-${section.id}`} className="font-display text-xl font-bold text-ink">
                {section.heading}
              </h3>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="mt-3 font-serif text-[1.05rem] leading-[1.8] text-ink/85">
                  {p}
                </p>
              ))}
              {section.links && section.links.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {section.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href as Route} className="text-link text-[15px]">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
        <SourceNote sources={["bea", "acs"]} className="mt-10" note="Distances are straight-line miles between city centers." />
      </div>
    </section>
  );
}
