"use client";

import { Switch as SwitchPrimitive } from "@base-ui-components/react/switch";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export const switchVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center rounded-full border border-border-strong bg-surface-active p-px outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus data-[checked]:border-transparent data-[checked]:bg-primary data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
  {
    variants: {
      size: {
        default: "h-5 w-9",
        sm: "h-4 w-7",
        lg: "h-6 w-11",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export const switchThumbVariants = cva(
  "pointer-events-none block rounded-full bg-surface-raised shadow-sm transition-transform duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)]",
  {
    variants: {
      size: {
        default: "size-4 data-[checked]:translate-x-4",
        sm: "size-3 data-[checked]:translate-x-3",
        lg: "size-5 data-[checked]:translate-x-5",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export function Switch({
  className,
  size,
  ...props
}: ComponentProps<typeof SwitchPrimitive.Root> & VariantProps<typeof switchVariants>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(switchVariants({ size }), className)}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className={switchThumbVariants({ size })} />
    </SwitchPrimitive.Root>
  );
}
