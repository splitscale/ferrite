"use client";

import { Toggle as TogglePrimitive } from "@base-ui-components/react/toggle";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export const toggleVariants = cva(
  "inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border text-body font-medium transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:text-fg-disabled [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        default: "border-transparent bg-transparent text-fg hover:bg-surface-hover active:bg-surface-active",
        outline: "border-border-strong bg-transparent text-fg hover:bg-surface-hover active:bg-surface-active",
      },
      intent: {
        none: "data-[pressed]:bg-surface-selected",
        primary: "data-[pressed]:border-transparent data-[pressed]:bg-primary data-[pressed]:text-on-intent data-[pressed]:hover:bg-primary-hover",
        success: "data-[pressed]:border-transparent data-[pressed]:bg-success data-[pressed]:text-on-intent data-[pressed]:hover:bg-success-hover",
        warning: "data-[pressed]:border-transparent data-[pressed]:bg-warning data-[pressed]:text-on-warning data-[pressed]:hover:bg-warning-hover",
        danger: "data-[pressed]:border-transparent data-[pressed]:bg-danger data-[pressed]:text-on-intent data-[pressed]:hover:bg-danger-hover",
      },
      size: {
        default: "h-[var(--frte-control-height-md)] min-w-[var(--frte-control-height-md)] px-2",
        sm: "h-[var(--frte-control-height-sm)] min-w-[var(--frte-control-height-sm)] px-1.5",
        lg: "h-[var(--frte-control-height-lg)] min-w-[var(--frte-control-height-lg)] px-3",
      },
    },
    defaultVariants: { variant: "default", intent: "none", size: "default" },
  },
);

export function Toggle({
  className,
  variant,
  intent,
  size,
  ...props
}: ComponentProps<typeof TogglePrimitive> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, intent, size }), className)}
      {...props}
    />
  );
}
