import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";
import { BubbleCard } from "@/components/BubbleCard";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: { absolute: "Page not found | RentX" },
  robots: { index: false, follow: true }
};

export default function NotFound() {
  return (
    <>
      <NoAds />
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md space-y-5">
        <BubbleCard className="space-y-5 p-8">
          <div className="space-y-2">
          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight">
            We couldn&apos;t find that page
          </h1>
          <p className="text-[16px] leading-relaxed text-ink/75">
            The page you&apos;re looking for may have moved or doesn&apos;t exist. You can search
            for a city or state below, or head back to the homepage.
          </p>
          </div>
          <div className="text-left">
            <SearchBar />
          </div>
        </BubbleCard>
        <div className="flex flex-wrap justify-center gap-3 text-xs">
          <Link href="/" className={primaryButtonClass}>
            Go to homepage
          </Link>
          <Link href="/states" className={secondaryButtonClass}>
            Explore states
          </Link>
          <Link href="/cities" className={secondaryButtonClass}>
            Explore cities
          </Link>
        </div>
      </div>
    </div>
    </>
  );
}

