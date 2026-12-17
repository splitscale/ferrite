import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";
import { INTENT_BACKGROUND } from "@/lib/constants/map-styles";

export const mapPinVariants = cva(
  "relative flex items-center justify-center rounded-sm border-2 border-surface-raised text-on-intent transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] data-selected:outline-3 data-selected:outline-primary [&_svg]:shrink-0",
  {
    variants: {
      intent: { ...INTENT_BACKGROUND, none: "bg-fg-muted text-surface", warning: "bg-warning text-on-warning" },
      size: { default: "size-7 [&_svg]:size-4", sm: "size-5 [&_svg]:size-3" },
    },
    defaultVariants: { intent: "none", size: "default" },
  },
);

export type MapPinProps = ComponentProps<"div"> & VariantProps<typeof mapPinVariants> & { selected?: boolean };

export function MapPin({ className, intent, size, selected = false, ...props }: MapPinProps) {
  return (
    <div
      data-slot="map-pin"
      data-selected={selected || undefined}
      className={cn(mapPinVariants({ intent, size }), className)}
      {...props}
    />
  );
}
