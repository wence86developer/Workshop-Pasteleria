/**
 * shadcn/ui Badge Component
 */
import * as React from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {}

export function Badge({ className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-rose px-2 py-0.5 text-xs font-semibold text-white",
        className
      )}
      {...props}
    />
  );
}
