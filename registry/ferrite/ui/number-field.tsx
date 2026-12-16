"use client";

import { NumberField as NumberFieldPrimitive } from "@base-ui-components/react/number-field";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { inputGroupVariants } from "@/registry/ferrite/ui/input-group";
import type { VariantProps } from "class-variance-authority";

export function NumberField({ className, ...props }: ComponentProps<typeof NumberFieldPrimitive.Root>) {
  return (
    <NumberFieldPrimitive.Root
      data-slot="number-field"
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  );
}

export function NumberFieldGroup({
  className,
  intent,
  size,
  ...props
}: ComponentProps<typeof NumberFieldPrimitive.Group> & VariantProps<typeof inputGroupVariants>) {
  return (
    <NumberFieldPrimitive.Group
      data-slot="number-field-group"
      className={cn(inputGroupVariants({ intent, size }), "overflow-hidden", className)}
      {...props}
    />
  );
}

export function NumberFieldInput({ className, ...props }: ComponentProps<typeof NumberFieldPrimitive.Input>) {
  return (
    <NumberFieldPrimitive.Input
      data-slot="input-group-control"
      className={cn(
        "h-full min-w-0 flex-1 bg-transparent px-2 text-body text-fg outline-none placeholder:text-fg-muted disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

const STEP_BUTTON =
  "flex h-full w-5 shrink-0 cursor-pointer items-center justify-center border-l border-border text-fg-muted outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] hover:bg-surface-hover hover:text-fg active:bg-surface-active disabled:cursor-not-allowed disabled:text-fg-disabled [&_svg]:size-3";

export function NumberFieldIncrement({ className, children, ...props }: ComponentProps<typeof NumberFieldPrimitive.Increment>) {
  return (
    <NumberFieldPrimitive.Increment
      data-slot="number-field-increment"
      className={cn(STEP_BUTTON, className)}
      {...props}
    >
      {children ?? <ChevronUp aria-hidden="true" />}
    </NumberFieldPrimitive.Increment>
  );
}

export function NumberFieldDecrement({ className, children, ...props }: ComponentProps<typeof NumberFieldPrimitive.Decrement>) {
  return (
    <NumberFieldPrimitive.Decrement
      data-slot="number-field-decrement"
      className={cn(STEP_BUTTON, className)}
      {...props}
    >
      {children ?? <ChevronDown aria-hidden="true" />}
    </NumberFieldPrimitive.Decrement>
  );
}
