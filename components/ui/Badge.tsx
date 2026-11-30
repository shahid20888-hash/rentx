import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  className?: string;
  tone?: "neutral" | "sign" | "amber";
};

const tones = {
  neutral: "border-line bg-paper text-ink",
  sign: "border-transparent bg-sign-soft text-sign",
  amber: "border-transparent bg-amber-soft text-amber-ink"
} as const;

export function Badge({ children, className = "", tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border px-2.5 py-1 text-[13px] font-semibold leading-none ${tones[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
