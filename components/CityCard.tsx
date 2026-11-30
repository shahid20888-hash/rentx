import Link from "next/link";
import { IndexMeter, indexSentence } from "./IndexMeter";

type CityCardProps = {
  name: string;
  stateCode: string;
  slug: string;
  summary?: string;
  costIndex?: number;
};

export function CityCard({ name, stateCode, slug, costIndex }: CityCardProps) {
  return (
    <Link
      href={`/city/${slug}`}
      className="group flex flex-col gap-4 rounded-xl border border-line bg-white p-5 no-underline transition-colors hover:border-sign"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold leading-tight text-ink group-hover:text-sign">{name}</h3>
          <p className="text-sm text-muted">{stateCode}</p>
        </div>
        {typeof costIndex === "number" && (
          <p className="text-right">
            <span className="block font-display text-2xl font-extrabold leading-none text-ink">{costIndex.toFixed(1)}</span>
            <span className="text-xs text-muted">price level</span>
          </p>
        )}
      </div>
      {typeof costIndex === "number" && (
        <div className="space-y-2">
          <IndexMeter value={costIndex} label={name} size="sm" />
          <p className="pt-1 text-sm text-ink/80">{indexSentence(costIndex)}</p>
        </div>
      )}
    </Link>
  );
}
