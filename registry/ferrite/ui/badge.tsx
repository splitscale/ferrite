"use client";

import { useRender } from "@base-ui-components/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/registry/ferrite/lib/utils";

export const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-sm border border-transparent px-1.5 py-px text-body-sm font-medium transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "",
        outline: "bg-transparent",
        ghost: "",
      },
      intent: {
        none: "",
        primary: "",
        success: "",
        warning: "",
        danger: "",
      },
    },
    compoundVariants: [
      { variant: "default", intent: "none", class: "bg-surface-active text-fg" },
      { variant: "default", intent: "primary", class: "bg-primary text-on-intent" },
      { variant: "default", intent: "success", class: "bg-success text-on-intent" },
      { variant: "default", intent: "warning", class: "bg-warning text-on-warning" },
      { variant: "default", intent: "danger", class: "bg-danger text-on-intent" },
      { variant: "outline", intent: "none", class: "border-border-strong text-fg" },
      { variant: "outline", intent: "primary", class: "border-primary text-primary-text" },
      { variant: "outline", intent: "success", class: "border-success text-success-text" },
      { variant: "outline", intent: "warning", class: "border-warning text-warning-text" },
      { variant: "outline", intent: "danger", class: "border-danger text-danger-text" },
      { variant: "ghost", intent: "none", class: "bg-surface-hover text-fg" },
      { variant: "ghost", intent: "primary", class: "bg-primary-subtle text-primary-text" },
      { variant: "ghost", intent: "success", class: "bg-success-subtle text-success-text" },
      { variant: "ghost", intent: "warning", class: "bg-warning-subtle text-warning-text" },
      { variant: "ghost", intent: "danger", class: "bg-danger-subtle text-danger-text" },
    ],
    defaultVariants: { variant: "default", intent: "none" },
  },
);

export type BadgeProps = useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, intent, render, ...props }: BadgeProps) {
  return useRender({
    defaultTagName: "span",
    render,
    props: {
      "data-slot": "badge",
      className: cn(badgeVariants({ variant, intent }), className),
      ...props,
    },
  });
}
