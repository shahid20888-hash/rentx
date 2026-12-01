type StatPill = {
  label: string;
  value: string;
  note?: string;
  /** Pricier than average (orange dot); false = cheaper (green dot); undefined = no dot. */
  warn?: boolean;
};

/** Four glassy stat chips that sit on a photo hero. */
export function StatPills({ items }: { items: StatPill[] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl bg-white/12 px-4 py-3 ring-1 ring-white/20 backdrop-blur-md">
          <dt className="text-[13px] font-medium text-white/85">{item.label}</dt>
          <dd className="mt-0.5 font-display text-2xl font-semibold leading-tight text-white sm:text-[1.75rem]">{item.value}</dd>
          {item.note && (
            <dd className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white/90">
              {item.warn !== undefined && <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${item.warn ? "bg-pricier" : "bg-cheaper"}`} />}
              {item.note}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
