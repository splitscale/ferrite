"use client";

import { Progress as ProgressPrimitive } from "@base-ui-components/react/progress";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export const progressIndicatorVariants = cva("h-full transition-[width] duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)]", {
  variants: {
    intent: {
      none: "bg-fg-muted",
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-danger",
    },
  },
  defaultVariants: { intent: "primary" },
});

export type ProgressProps = Omit<ComponentProps<typeof ProgressPrimitive.Root>, "value"> &
  VariantProps<typeof progressIndicatorVariants> & {
    value?: number;
    stripes?: boolean;
    animate?: boolean;
  };

export function Progress({
  className,
  value,
  intent,
  stripes = true,
  animate = true,
  ...props
}: ProgressProps) {
  const indeterminate = value === undefined;
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value ?? null}
      className={cn("w-full", className)}
      {...props}
    >
      <ProgressPrimitive.Track
        data-slot="progress-track"
        className="relative h-2 w-full overflow-hidden rounded-full bg-surface-active"
      >
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className={cn(
            progressIndicatorVariants({ intent }),
            indeterminate && "w-full",
            (stripes || indeterminate) && "bg-progress-stripes",
            (animate || indeterminate) && "animate-progress-stripes motion-reduce:animate-none",
          )}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}
