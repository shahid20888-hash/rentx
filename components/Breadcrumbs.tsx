import Link from "next/link";
import { breadcrumbSchema } from "@/lib/schema";

type Crumb = {
  label: string;
  href?: string;
};

type BreadcrumbsProps = {
  items: Crumb[];
  showSchema?: boolean;
  tone?: "light" | "dark";
};

export function Breadcrumbs({ items, showSchema = true, tone = "light" }: BreadcrumbsProps) {
  const lastIndex = items.length - 1;

  const schema =
    showSchema &&
    breadcrumbSchema(
      items.map((item, index) => ({
        name: item.label,
        // The current page is the last crumb: no "item" (Google then uses the page URL).
        url: index === lastIndex ? undefined : (item.href ?? "/"),
        position: index + 1
      }))
    );

  const base = tone === "dark" ? "text-white/70" : "text-muted";
  const link = tone === "dark" ? "text-white/85 hover:text-white" : "text-ink/75 hover:text-sign";
  const current = tone === "dark" ? "text-white" : "text-ink";

  return (
    <>
      <nav aria-label="Breadcrumb" className={`text-sm ${base}`}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {items.map((item, index) => {
            const isLast = index === lastIndex;
            return (
              <li key={`${item.label}-${index}`} className="flex items-center gap-2">
                {index > 0 && (
                  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className="opacity-60">
                    <path d="m4.5 2.5 3.5 3.5-3.5 3.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  </svg>
                )}
                {item.href && !isLast ? (
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  <Link href={item.href as any} className={`-my-3 inline-block py-3 font-medium no-underline ${link}`}>
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current={isLast ? "page" : undefined} className={`font-semibold ${current}`}>
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      {showSchema && schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
    </>
  );
}
