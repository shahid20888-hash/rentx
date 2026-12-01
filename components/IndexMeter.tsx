type IndexMeterProps = {
  value: number;
  label?: string;
  size?: "sm" | "md";
};

// Scale runs 0–200 so the US average (100) always sits in the middle.
const SCALE_MAX = 200;

export function indexTone(value: number) {
  if (value >= 101) return "amber" as const;
  if (value <= 99) return "sign" as const;
  return "neutral" as const;
}

/** "12.4% above US average", using the same one-decimal precision BEA publishes. */
export function indexSentence(value: number) {
  const diff = Math.round(Math.abs(value - 100) * 10) / 10;
  if (diff < 1) return "About the US average";
  return `${diff.toFixed(1)}% ${value > 100 ? "above" : "below"} US average`;
}

export function IndexMeter({ value, label, size = "md" }: IndexMeterProps) {
  const pct = Math.max(2, Math.min(100, (value / SCALE_MAX) * 100));
  const tone = indexTone(value);
  const fill = tone === "amber" ? "bg-pricier" : tone === "sign" ? "bg-cheaper" : "bg-ink/40";
  const height = size === "sm" ? "h-1.5" : "h-2.5";

  return (
    <div
      role="img"
      aria-label={`${label ? `${label}: ` : ""}index ${value.toFixed(1)}, ${indexPhrase(value)}`}
      className="w-full"
    >
      <div className={`relative w-full overflow-hidden rounded-full bg-ink/[0.07] ${height}`}>
        <div className={`absolute inset-y-0 left-0 rounded-full ${fill}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="relative h-0">
        {/* US average marker */}
        <span
          aria-hidden="true"
          className={`absolute left-1/2 w-px -translate-x-1/2 bg-ink ${size === "sm" ? "-top-[9px] h-3" : "-top-[13px] h-4"}`}
        />
      </div>
    </div>
  );
}

/** indexSentence for use mid-sentence: "5.8% above US average", "about the US average". */
export function indexPhrase(value: number) {
  const s = indexSentence(value);
  return s.charAt(0).toLowerCase() + s.slice(1);
}
