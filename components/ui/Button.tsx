import type { ButtonHTMLAttributes, ReactNode } from "react";
import { pillButtonClass } from "./PillButton";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary";
};

export const primaryButtonClass = pillButtonClass;

export const secondaryButtonClass =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-[15px] font-semibold text-ink no-underline transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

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
