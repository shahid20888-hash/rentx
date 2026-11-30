import { indexSentence } from "./IndexMeter";

type StatPillsProps = {
  overall: number;
  rent: number;
  homePrice: number;
  utilities: number;
};

export function StatPills({ overall, rent, homePrice, utilities }: StatPillsProps) {
  const items = [
    { label: "Overall", value: overall },
    { label: "Rent", value: rent },
    { label: "Home prices", value: homePrice },
    { label: "Utilities", value: utilities }
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/20 bg-white/20 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="bg-sign-deep/60 px-4 py-4">
          <dt className="text-sm text-white/75">{item.label}</dt>
          <dd className="mt-1 font-display text-3xl font-extrabold leading-none text-white">{item.value}</dd>
          <dd className={`mt-2 text-xs font-semibold ${item.value > 102 ? "text-amber" : "text-white/80"}`}>
            {indexSentence(item.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
