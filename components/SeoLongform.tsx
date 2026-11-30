import Link from "next/link";

type SeoLongformLink = {
  href: string;
  label: string;
};

type SeoLongformSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  internalLinks?: SeoLongformLink[];
};

type SeoLongformProps = {
  title: string;
  summary: string;
  sections: SeoLongformSection[];
  defaultExpanded?: boolean;
};

// Rendered in full (no "read more" toggle) so readers and search engines see the same page.
export function SeoLongform({ title, summary, sections }: SeoLongformProps) {
  return (
    <section aria-labelledby="longform-heading" className="border-t border-line pt-12">
      <div className="max-w-prose">
        <h2 id="longform-heading" className="section-title">
          {title}
        </h2>
        <p className="mt-4 font-serif text-[1.075rem] leading-[1.8] text-ink/85">{summary}</p>

        {sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h3 className="font-display text-xl font-bold text-ink">{section.heading}</h3>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-4 font-serif text-[1.075rem] leading-[1.8] text-ink/85">
                {paragraph}
              </p>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-4 list-disc space-y-2 pl-6 font-serif text-[1.075rem] leading-[1.7] text-ink/85 marker:text-sign">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
            {section.internalLinks && section.internalLinks.length > 0 && (
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
                {section.internalLinks.map((link) => (
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  <Link key={`${section.heading}-${link.href}`} href={link.href as any} className="text-link">
                    {link.label}
                  </Link>
                ))}
              </p>
            )}
          </section>
        ))}
      </div>
    </section>
  );
}
