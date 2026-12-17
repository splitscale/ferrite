import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@splitscale/ferrite";
import { INTENT_BACKGROUND } from "@/lib/constants/map-styles";

export function MapLegend({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="map-legend" className={cn("flex flex-col gap-1 text-body-sm text-fg", className)} {...props} />;
}

export function MapLegendTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="map-legend-title" className={cn("text-2xs text-fg-muted", className)} {...props} />;
}

export const mapLegendSwatchVariants = cva("shrink-0", {
  variants: {
    intent: INTENT_BACKGROUND,
    shape: {
      square: "size-3 rounded-xs",
      circle: "size-2.5 rounded-full",
      line: "h-1 w-4",
    },
  },
  defaultVariants: { intent: "none", shape: "square" },
});

export type MapLegendItemProps = ComponentProps<"div"> & VariantProps<typeof mapLegendSwatchVariants> & { color?: string };

export function MapLegendItem({ intent, shape, color, children, className, ...props }: MapLegendItemProps) {
  return (
    <div data-slot="map-legend-item" className={cn("flex items-center gap-2", className)} {...props}>
      <span aria-hidden className={mapLegendSwatchVariants({ intent, shape })} style={{ backgroundColor: color }} />
      {children}
    </div>
  );
}

export type MapLegendRampProps = ComponentProps<"div"> & { colors: readonly string[]; low?: ReactNode; high?: ReactNode };

export function MapLegendRamp({ colors, low = "Low", high = "High", className, ...props }: MapLegendRampProps) {
  return (
    <div data-slot="map-legend-ramp" className={className} {...props}>
      <div className="h-2" style={{ backgroundImage: `linear-gradient(to right, ${colors.join(", ")})` }} />
      <div className="mt-0.5 flex justify-between text-2xs text-fg-muted tabular-nums">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}
