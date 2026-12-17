import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";

export const mapPinVariants = cva(
  "flex size-7 items-center justify-center rounded-sm border-2 border-surface-raised transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] [&_svg]:size-4",
  {
    variants: {
      intent: {
        none: "bg-fg text-surface",
        primary: "bg-primary text-on-intent",
        success: "bg-success text-on-intent",
        warning: "bg-warning text-on-warning",
        danger: "bg-danger text-on-intent",
      },
    },
    defaultVariants: { intent: "none" },
  },
);

export function MapPin({ className, intent, ...props }: ComponentProps<"div"> & VariantProps<typeof mapPinVariants>) {
  return <div data-slot="map-pin" className={cn(mapPinVariants({ intent }), className)} {...props} />;
}
