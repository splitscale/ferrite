import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export const textareaVariants = cva(
  "field-sizing-content min-h-[var(--frte-control-height-lg)] w-full rounded-sm border bg-surface-raised px-2 py-1.5 text-body text-fg transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] outline-none placeholder:text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 disabled:text-fg-disabled aria-invalid:border-danger",
  {
    variants: {
      intent: {
        none: "border-border-strong",
        primary: "border-primary",
        success: "border-success",
        warning: "border-warning",
        danger: "border-danger",
      },
    },
    defaultVariants: { intent: "none" },
  },
);

export function Textarea({
  className,
  intent,
  ...props
}: ComponentProps<"textarea"> & VariantProps<typeof textareaVariants>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(textareaVariants({ intent }), className)}
      {...props}
    />
  );
}
