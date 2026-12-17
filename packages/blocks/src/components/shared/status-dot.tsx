import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";

export const statusDotVariants = cva("inline-block size-2 shrink-0 rounded-full", {
  variants: {
    intent: {
      none: "bg-fg-muted",
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-danger",
    },
  },
  defaultVariants: { intent: "none" },
});

export function StatusDot({ className, intent, ...props }: ComponentProps<"span"> & VariantProps<typeof statusDotVariants>) {
  return <span data-slot="status-dot" className={cn(statusDotVariants({ intent }), className)} {...props} />;
}
