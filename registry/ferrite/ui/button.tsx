"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { hasLeadingElement } from "@/registry/ferrite/lib/helpers/button";
import { cn } from "@/registry/ferrite/lib/utils";
import { Spinner } from "@/registry/ferrite/ui/spinner";

export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border text-body font-medium no-underline transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 disabled:text-fg-disabled data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:text-fg-disabled aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>[data-slot^=kbd]:last-child]:ml-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        default: "",
        outline: "bg-transparent",
        ghost: "border-transparent bg-transparent",
        link: "border-transparent bg-transparent underline-offset-2 hover:underline",
      },
      intent: {
        none: "",
        primary: "",
        success: "",
        warning: "",
        danger: "",
      },
      size: {
        default: "h-[var(--frte-control-height-md)] px-3 data-[leading-element]:has-[>svg:first-child]:pl-2 has-[>[data-slot^=kbd]:last-child]:pr-[3px]",
        sm: "h-[var(--frte-control-height-sm)] px-2 data-[leading-element]:has-[>svg:first-child]:pl-1.5 has-[>[data-slot^=kbd]:last-child]:pr-[3px] [&_[data-slot=kbd]]:h-4 [&_[data-slot=kbd]]:min-w-4",
        lg: "h-[var(--frte-control-height-lg)] px-4 data-[leading-element]:has-[>svg:first-child]:pl-3 has-[>[data-slot^=kbd]:last-child]:pr-[5px]",
        icon: "size-[var(--frte-control-height-md)] px-0",
        "icon-sm": "size-[var(--frte-control-height-sm)] px-0",
        "icon-lg": "size-[var(--frte-control-height-lg)] px-0",
      },
    },
    compoundVariants: [
      { variant: "default", intent: "none", class: "border-border-strong bg-surface-raised text-fg hover:bg-surface-hover active:bg-surface-active" },
      { variant: "default", intent: "primary", class: "border-transparent bg-primary text-on-intent hover:bg-primary-hover active:bg-primary-active" },
      { variant: "default", intent: "success", class: "border-transparent bg-success text-on-intent hover:bg-success-hover active:bg-success-active" },
      { variant: "default", intent: "warning", class: "border-transparent bg-warning text-on-warning hover:bg-warning-hover active:bg-warning-active" },
      { variant: "default", intent: "danger", class: "border-transparent bg-danger text-on-intent hover:bg-danger-hover active:bg-danger-active" },
      { variant: "outline", intent: "none", class: "border-border-strong text-fg hover:bg-surface-hover active:bg-surface-active" },
      { variant: "outline", intent: "primary", class: "border-primary text-primary-text hover:bg-primary-subtle active:bg-primary-subtle-active" },
      { variant: "outline", intent: "success", class: "border-success text-success-text hover:bg-success-subtle active:bg-success-subtle-active" },
      { variant: "outline", intent: "warning", class: "border-warning text-warning-text hover:bg-warning-subtle active:bg-warning-subtle-active" },
      { variant: "outline", intent: "danger", class: "border-danger text-danger-text hover:bg-danger-subtle active:bg-danger-subtle-active" },
      { variant: "ghost", intent: "none", class: "text-fg hover:bg-surface-hover active:bg-surface-active" },
      { variant: "ghost", intent: "primary", class: "text-primary-text hover:bg-primary-subtle active:bg-primary-subtle-active" },
      { variant: "ghost", intent: "success", class: "text-success-text hover:bg-success-subtle active:bg-success-subtle-active" },
      { variant: "ghost", intent: "warning", class: "text-warning-text hover:bg-warning-subtle active:bg-warning-subtle-active" },
      { variant: "ghost", intent: "danger", class: "text-danger-text hover:bg-danger-subtle active:bg-danger-subtle-active" },
      { variant: "link", intent: "none", class: "text-fg" },
      { variant: "link", intent: "primary", class: "text-primary-text" },
      { variant: "link", intent: "success", class: "text-success-text" },
      { variant: "link", intent: "warning", class: "text-warning-text" },
      { variant: "link", intent: "danger", class: "text-danger-text" },
    ],
    defaultVariants: { variant: "default", intent: "none", size: "default" },
  },
);

export type ButtonProps = ComponentProps<typeof ButtonPrimitive> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
  };

export function Button({
  className,
  variant,
  intent,
  size,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-leading-element={loading || hasLeadingElement(children) || undefined}
      className={cn(buttonVariants({ variant, intent, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </ButtonPrimitive>
  );
}
