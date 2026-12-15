import { NoAds } from "@/components/NoAds";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { allCredits } from "@/lib/photos";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Image credits",
  description: "Every photo used on RentX, with its photographer, license and source. Place photos come from Wikimedia Commons; lifestyle photos from Pexels.",
  path: "/image-credits/"
});

export default function ImageCreditsPage() {
  const credits = allCredits();
  const bySource = credits.reduce<Record<string, number>>((acc, c) => ({ ...acc, [c.credit.source]: (acc[c.credit.source] ?? 0) + 1 }), {});

  return (
    <>
      <NoAds />
    <div className="space-y-10">
      <header className="space-y-4 border-b border-line pb-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Image credits" }]} />
        <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Image credits</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/80">
          RentX uses {credits.length} photos:{" "}
          {Object.entries(bySource)
            .map(([s, n]) => `${n} from ${s}`)
            .join(" and ")}
          . Place photos are from Wikimedia Commons under public domain, CC0, CC BY or CC BY-SA licenses; lifestyle photos are
          from Pexels under the Pexels License. Photos of people are stock photos of models, not RentX users or customers. All
          photos were resized and converted to WebP.
        </p>
      </header>

      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[720px] text-left text-[14px]">
          <thead className="border-b border-line bg-mist text-[13px] text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Photo</th>
              <th scope="col" className="px-4 py-3 font-semibold">Author</th>
              <th scope="col" className="px-4 py-3 font-semibold">License</th>
              <th scope="col" className="px-4 py-3 font-semibold">Used on</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {credits.map(({ id, credit }) => (
              <tr key={id} className="align-top">
                <td className="px-4 py-2.5">
                  <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-link font-medium">
                    {credit.title}
                  </a>
                  <span className="block text-xs text-muted">{credit.source}</span>
                </td>
                <td className="px-4 py-2.5">
                  {credit.authorUrl ? (
                    <a href={credit.authorUrl} target="_blank" rel="noopener noreferrer" className="text-ink underline-offset-2 hover:underline">
                      {credit.author}
                    </a>
                  ) : (
                    credit.author
                  )}
                </td>
                <td className="px-4 py-2.5">
                  <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="text-ink underline-offset-2 hover:underline">
                    {credit.license}
                  </a>
                </td>
                <td className="px-4 py-2.5 text-muted">
                  {(credit.usedOn ?? []).map((u) => (
                    <a key={u} href={u} className="mr-2 text-muted underline-offset-2 hover:text-brand hover:underline">
                      {u}
                    </a>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
}
