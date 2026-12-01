import type { RppHistory } from "@/lib/data";

type Bar = { label: string; value: number; tone: "sign" | "amber" | "ink" };

type CompareBarsProps = {
  title: string;
  groups: { heading: string; bars: Bar[] }[];
};

const toneFill = { sign: "fill-cheaper", amber: "fill-pricier", ink: "fill-ink/30" } as const;

/**
 * Horizontal bars on a 0–max scale with a line at the US average (100).
 * Inline SVG so it needs no chart library and inherits the design tokens.
 */
export function CompareBars({ title, groups }: CompareBarsProps) {
  const max = Math.max(140, ...groups.flatMap((g) => g.bars.map((b) => Math.ceil(b.value / 20) * 20)));
  const labelW = 150;
  const chartW = 420;
  const valueW = 56;
  const rowH = 26;
  const headH = 26;
  const gap = 14;
  const width = labelW + chartW + valueW;
  let y = 0;
  const layout = groups.map((g) => {
    const top = y;
    y += headH + g.bars.length * rowH + gap;
    return { ...g, top };
  });
  const height = y + 18;
  const x = (v: number) => labelW + (v / max) * chartW;

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title} className="h-auto w-full">
        <title>{title}</title>
        {layout.map((g) => (
          <g key={g.heading}>
            <text x={0} y={g.top + 17} className="fill-ink text-[13px] font-bold">
              {g.heading}
            </text>
            {g.bars.map((b, i) => {
              const by = g.top + headH + i * rowH;
              return (
                <g key={b.label}>
                  <text x={0} y={by + 15} className="fill-ink/80 text-[12px]">
                    {b.label}
                  </text>
                  <rect x={labelW} y={by + 4} width={chartW} height={14} rx={3} className="fill-ink/[0.06]" />
                  <rect x={labelW} y={by + 4} width={Math.max(2, x(b.value) - labelW)} height={14} rx={3} className={toneFill[b.tone]} />
                  <text x={width} y={by + 15} textAnchor="end" className="fill-ink text-[12px] font-bold">
                    {b.value.toFixed(1)}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
        <line x1={x(100)} x2={x(100)} y1={0} y2={height - 16} className="stroke-ink" strokeWidth={1} strokeDasharray="3 3" />
        <text x={x(100)} y={height - 3} textAnchor="middle" className="fill-muted text-[11px]">
          US = 100
        </text>
      </svg>
    </figure>
  );
}

type TrendSeries = { label: string; history: RppHistory; tone: "sign" | "amber" };

const toneStroke = { sign: "stroke-brand", amber: "stroke-ink/40" } as const;
const toneDot = { sign: "fill-brand", amber: "fill-ink/40" } as const;

/** All-items price level over time for up to two places, against the flat US = 100 line. */
export function TrendChart({ title, series }: { title: string; series: TrendSeries[] }) {
  const years = Object.keys(series[0].history).map(Number).sort((a, b) => a - b);
  const values = series.flatMap((s) => years.map((y) => s.history[String(y)]?.all).filter((v): v is number => v !== undefined));
  const lo = Math.floor(Math.min(95, ...values) / 5) * 5;
  const hi = Math.ceil(Math.max(105, ...values) / 5) * 5;
  const W = 640;
  const H = 260;
  const pad = { l: 40, r: 16, t: 16, b: 30 };
  const px = (year: number) => pad.l + ((year - years[0]) / (years[years.length - 1] - years[0])) * (W - pad.l - pad.r);
  const py = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += 5) ticks.push(v);
  const yearTicks = years.filter((y) => y % 4 === 0 || y === years[years.length - 1]);

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title} className="h-auto w-full">
        <title>{title}</title>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={py(t)} y2={py(t)} className={t === 100 ? "stroke-ink" : "stroke-line"} strokeWidth={1} strokeDasharray={t === 100 ? "3 3" : undefined} />
            <text x={pad.l - 6} y={py(t) + 4} textAnchor="end" className="fill-muted text-[11px]">
              {t}
            </text>
          </g>
        ))}
        {yearTicks.map((y) => (
          <text key={y} x={px(y)} y={H - 8} textAnchor="middle" className="fill-muted text-[11px]">
            {y}
          </text>
        ))}
        {series.map((s) => {
          const pts = years.filter((y) => s.history[String(y)]).map((y) => [px(y), py(s.history[String(y)].all)] as const);
          const last = pts[pts.length - 1];
          return (
            <g key={s.label}>
              <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" className={toneStroke[s.tone]} strokeWidth={2.5} strokeLinejoin="round" />
              <circle cx={last[0]} cy={last[1]} r={4} className={toneDot[s.tone]} />
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink/80">
        {series.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-2">
            <span aria-hidden="true" className={`inline-block h-1 w-5 rounded ${s.tone === "sign" ? "bg-brand" : "bg-ink/40"}`} />
            {s.label}
          </span>
        ))}
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="inline-block w-5 border-t border-dashed border-ink" />
          US average (100)
        </span>
      </figcaption>
    </figure>
  );
}
