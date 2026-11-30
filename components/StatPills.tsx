type StatPill = {
  label: string;
  value: string;
  note?: string;
  /** Highlight the note in amber (e.g. "above average"). */
  warn?: boolean;
};

export function StatPills({ items }: { items: StatPill[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/20 bg-white/20 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="bg-sign-deep px-4 py-4">
          <dt className="text-sm text-white/90">{item.label}</dt>
          <dd className="mt-1 font-display text-2xl font-extrabold leading-none text-white sm:text-3xl">{item.value}</dd>
          {item.note && (
            <dd className={`mt-2 text-xs font-semibold ${item.warn ? "text-amber-soft" : "text-white/90"}`}>{item.note}</dd>
          )}
        </div>
      ))}
    </dl>
  );
}
