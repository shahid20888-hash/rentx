import type { ReactNode } from "react";
import { faqSchema } from "@/lib/schema";

export type FAQItem = {
  question: string;
  answer: ReactNode;
  /** Same answer as plain text, for the structured data; needed when `answer` is not a string. */
  text?: string;
};

type FAQProps = {
  items: FAQItem[];
  heading?: string;
};

export function FAQ({ items, heading = "Frequently asked questions" }: FAQProps) {
  const schema = faqSchema(
    items.map((item) => ({
      question: item.question,
      answer: item.text ?? (typeof item.answer === "string" ? item.answer : "")
    }))
  );

  return (
    <section aria-label={heading} className="space-y-5">
      <h2 className="section-title">{heading}</h2>
      <div className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <details key={item.question} className="group py-1 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-lg font-semibold text-ink">
              <span>{item.question}</span>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                className="shrink-0 text-sign transition-transform group-open:rotate-45"
              >
                <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </summary>
            <div className="max-w-prose pb-5 text-[16px] leading-relaxed text-ink/80">{item.answer}</div>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </section>
  );
}
