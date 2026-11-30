import type { ButtonHTMLAttributes, ReactNode } from "react";
import { pillButtonClass } from "./PillButton";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary";
};

export const primaryButtonClass = pillButtonClass;

export const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-ink/15 bg-white px-5 py-2.5 text-[15px] font-semibold text-ink no-underline transition hover:border-sign hover:text-sign focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sign focus-visible:ring-offset-2";

export function Button({ children, className = "", variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`${variant === "secondary" ? secondaryButtonClass : primaryButtonClass} ${className}`.trim()}
    >
      {children}
    </button>
  );
}
