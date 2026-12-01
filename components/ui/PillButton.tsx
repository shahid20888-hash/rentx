import type { ButtonHTMLAttributes, ReactNode } from "react";

export const pillButtonClass =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 py-2.5 text-[15px] font-semibold text-white no-underline transition hover:bg-brand-dark hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

type PillButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  className?: string;
};

export function PillButton({ children, className = "", ...props }: PillButtonProps) {
  return (
    <button {...props} className={`${pillButtonClass} ${className}`.trim()}>
      {children}
    </button>
  );
}
