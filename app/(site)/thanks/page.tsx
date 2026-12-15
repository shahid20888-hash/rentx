import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { BubbleCard } from "@/components/BubbleCard";
import { primaryButtonClass } from "@/components/ui/Button";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Thank You",
    description: "Thank you for reaching out to RentX.",
    path: "/thanks/"
  }),
  // Utility confirmation page; keep out of search results.
  robots: {
    index: false,
    follow: false
  }
};

export default function ThanksPage() {
  return (
    <>
      <NoAds />
    <div className="space-y-5">
      <header className="space-y-4 border-b border-line pb-10">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Thanks for getting in touch</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">
          We received your message. If you shared contact details, we will follow up as soon as we can.
        </p>
      </header>
      <BubbleCard as="section" className="space-y-4 p-6 text-sm">
        <h2 className="font-display text-xl font-bold">What Happens Next</h2>
        <p>
          In the meantime, you can continue exploring cost-of-living information across US cities and states, or read our short guides on budgeting and planning a move.
        </p>
        <div className="flex flex-wrap gap-3 text-xs">
          <Link href="/states" className={primaryButtonClass}>
            Explore States -&gt;
          </Link>
          <Link href="/cities" className={primaryButtonClass}>
            Explore Cities -&gt;
          </Link>
          <Link href="/guides" className={primaryButtonClass}>
            Read Guides -&gt;
          </Link>
        </div>
      </BubbleCard>
    </div>
    </>
  );
}
