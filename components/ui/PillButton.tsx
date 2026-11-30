import type { ButtonHTMLAttributes, ReactNode } from "react";

export const pillButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-sign px-5 py-2.5 text-[15px] font-semibold text-white no-underline transition hover:bg-sign-deep hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sign focus-visible:ring-offset-2";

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
