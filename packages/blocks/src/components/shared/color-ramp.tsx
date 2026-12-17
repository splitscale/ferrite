import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";
import { MapLegendRamp } from "@splitscale/ferrite-map";

export type ColorRampProps = ComponentProps<"div"> & {
  title: string;
  colors: readonly string[];
  low?: string;
  high?: string;
};

export function ColorRamp({ title, colors, low = "Low", high = "High", className, ...props }: ColorRampProps) {
  return (
    <div
      data-slot="color-ramp"
      className={cn("w-48 rounded-sm border border-border-strong bg-surface-raised p-2 text-fg", className)}
      {...props}
    >
      <p className="text-body-sm font-medium">{title}</p>
      <MapLegendRamp colors={colors} low={low} high={high} className="mt-2" />
    </div>
  );
}
