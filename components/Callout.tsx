import type { ReactNode } from "react";

type CalloutProps = {
  title: string;
  children: ReactNode;
  tone?: "info" | "success" | "warning" | "error";
};

const tones = {
  info: "border-ink/20 bg-white",
  success: "border-sign bg-sign-soft",
  warning: "border-amber bg-amber-soft",
  error: "border-red-600 bg-red-50"
} as const;

export function Callout({ title, children, tone = "info" }: CalloutProps) {
  return (
    <section aria-label={title} className={`rounded-xl border-l-4 px-5 py-5 sm:px-6 ${tones[tone]}`}>
      <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      <div className="mt-1.5 text-[15px] leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}
