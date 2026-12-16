"use client";

import { Input as InputPrimitive } from "@base-ui-components/react/input";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export const inputVariants = cva(
  "w-full min-w-0 rounded-sm border bg-surface-raised text-body text-fg transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] outline-none placeholder:text-fg-muted file:mr-2 file:border-0 file:bg-transparent file:text-body file:font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 disabled:text-fg-disabled read-only:bg-transparent aria-invalid:border-danger",
  {
    variants: {
      intent: {
        none: "border-border-strong",
        primary: "border-primary",
        success: "border-success",
        warning: "border-warning",
        danger: "border-danger",
      },
      size: {
        default: "h-[var(--frte-control-height-md)] px-2",
        sm: "h-[var(--frte-control-height-sm)] px-2",
        lg: "h-[var(--frte-control-height-lg)] px-3",
      },
    },
    defaultVariants: { intent: "none", size: "default" },
  },
);

export type InputProps = Omit<ComponentProps<typeof InputPrimitive>, "size"> &
  VariantProps<typeof inputVariants>;

export function Input({ className, intent, size, ...props }: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(inputVariants({ intent, size }), className)}
      {...props}
    />
  );
}
