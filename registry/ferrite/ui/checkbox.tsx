"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui-components/react/checkbox";
import { Check, Minus } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export function Checkbox({
  className,
  indeterminate,
  ...props
}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  const Mark = indeterminate ? Minus : Check;
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      indeterminate={indeterminate}
      className={cn(
        "peer inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-xs border border-border-strong bg-surface-raised text-on-intent outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus data-[checked]:border-transparent data-[checked]:bg-primary data-[indeterminate]:border-transparent data-[indeterminate]:bg-primary data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 aria-invalid:border-danger",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="flex">
        <Mark aria-hidden="true" className="size-3" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
