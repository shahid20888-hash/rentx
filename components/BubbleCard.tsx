import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

type BubbleCardProps<T extends ElementType = "div"> = {
  as?: T;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

// Plain white panel with a hairline border. No lift, no shadow stack:
// hierarchy comes from type and spacing, not from decoration.
const baseClasses = "rounded-card border border-line bg-white";

export function BubbleCard<T extends ElementType = "div">({
  as,
  children,
  className = "",
  ...rest
}: BubbleCardProps<T>) {
  const Component = (as ?? "div") as ElementType;

  return (
    <Component className={`${baseClasses} ${className}`.trim()} {...rest}>
      {children}
    </Component>
  );
}
