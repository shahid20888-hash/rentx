import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Container } from "@/components/Container";
import { buildMetadata } from "@/lib/seo";
import { popularShortcuts } from "@/lib/searchItems";
import { NavigationListener } from "@/components/interactive/MorphLink";

export const metadata: Metadata = buildMetadata({
  title: "RentX Cost of Living Explorer",
  description:
    "Compare price levels, rents, home values and incomes across US states and the 100 largest metros, using BEA and Census data.",
  path: "/"
});

export default function SiteLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <Header shortcuts={popularShortcuts()} />
      {/* Fixed header is 64/72px tall; photo heroes pull themselves up underneath it with -mt-*. */}
      <main className="flex-1 pb-10 pt-24 sm:pt-28">
        <Container>{children}</Container>
      </main>
      <Footer strip={popularShortcuts()} />
      <NavigationListener />
    </div>
  );
}
