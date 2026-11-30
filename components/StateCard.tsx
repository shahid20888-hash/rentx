import Link from "next/link";

type StateCardProps = {
  name: string;
  code: string;
  slug: string;
  summary?: string;
  cityCount?: number;
};

export function StateCard({ name, code, slug, cityCount }: StateCardProps) {
  return (
    <Link
      href={`/state/${slug}`}
      className="group flex items-center gap-4 rounded-xl border border-line bg-white p-4 no-underline transition-colors hover:border-sign"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-sign font-display text-sm font-extrabold text-white"
      >
        {code}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-lg font-bold leading-tight text-ink group-hover:text-sign">{name}</span>
        {typeof cityCount === "number" && (
          <span className="text-sm text-muted">
            {cityCount} {cityCount === 1 ? "city" : "cities"} covered
          </span>
        )}
      </span>
    </Link>
  );
}
