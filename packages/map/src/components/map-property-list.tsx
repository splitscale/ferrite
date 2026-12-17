import type { ComponentProps, ReactNode } from "react";
import { cn } from "@splitscale/ferrite";

export function MapPropertyList({ className, ...props }: ComponentProps<"dl">) {
  return <dl data-slot="map-property-list" className={cn("flex flex-col text-body-sm", className)} {...props} />;
}

export type MapPropertyProps = ComponentProps<"div"> & { label: ReactNode; unit?: ReactNode };

export function MapProperty({ label, unit, children, className, ...props }: MapPropertyProps) {
  return (
    <div data-slot="map-property" className={cn("flex items-baseline justify-between gap-4 py-0.5", className)} {...props}>
      <dt className="text-fg-muted">{label}</dt>
      <dd className="text-right tabular-nums">
        {children}
        {unit ? <span className="text-fg-muted"> {unit}</span> : null}
      </dd>
    </div>
  );
}
