import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  className?: string;
  tone?: "neutral" | "sign" | "amber";
};

const tones = {
  neutral: "border-line bg-mist text-ink",
  sign: "border-transparent bg-brand-soft text-brand-dark",
  amber: "border-transparent bg-pricier-soft text-pricier-ink"
} as const;

export function Badge({ children, className = "", tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-3 py-1 text-[13px] font-semibold leading-none ${tones[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
