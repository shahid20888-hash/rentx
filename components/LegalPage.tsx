import type { ReactNode } from "react";
import { BubbleCard } from "./BubbleCard";

/** Shared frame for policy pages: title, one-line summary, the real "Last updated" date and the body. */
export function LegalPage({ title, lead, lastUpdated, children }: { title: string; lead: string; lastUpdated: string; children: ReactNode }) {
  return (
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{title}</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-ink/80">{lead}</p>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
      </header>
      <BubbleCard as="section" className="legal max-w-prose space-y-10 p-6 text-[16px] leading-relaxed text-ink/85 sm:p-10">
        {children}
      </BubbleCard>
    </div>
  );
}

/** One titled section of a policy page. */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

export const LEGAL_UPDATED = "December 1, 2026";
export const SUPPORT_EMAIL = "support@rentx.us";
