/** Map colour for a price level: green below 100, neutral near 100, orange above. Data colours only. */
export function mapFill(level: number) {
  if (Math.abs(level - 100) < 1) return "#E4E8F0";
  const t = Math.max(-1, Math.min(1, (level - 100) / 12));
  const a = (0.25 + 0.75 * Math.abs(t)).toFixed(2);
  return t < 0 ? `rgba(18, 183, 106, ${a})` : `rgba(247, 144, 9, ${a})`;
}
