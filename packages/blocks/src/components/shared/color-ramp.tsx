import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";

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
      <div className="mt-2 h-2" style={{ backgroundImage: `linear-gradient(to right, ${colors.join(", ")})` }} />
      <div className="mt-1 flex justify-between text-2xs text-fg-muted">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}
