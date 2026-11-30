import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Container } from "@/components/Container";
import { buildMetadata } from "@/lib/seo";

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
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Header />
      <main className="flex-1 py-10 sm:py-14">
        <Container>{children}</Container>
      </main>
      <Footer />
    </div>
  );
}
