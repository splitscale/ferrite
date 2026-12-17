import type { ComponentProps, ReactNode } from "react";
import { cn } from "@splitscale/ferrite";

export function StatList({ className, ...props }: ComponentProps<"dl">) {
  return <dl data-slot="stat-list" className={cn("grid grid-cols-2 gap-3", className)} {...props} />;
}

export function Stat({ label, children, className, ...props }: ComponentProps<"div"> & { label: ReactNode }) {
  return (
    <div data-slot="stat" className={cn("flex flex-col", className)} {...props}>
      <dt className="text-body-sm text-fg-muted">{label}</dt>
      <dd className="text-title font-semibold tabular-nums">{children}</dd>
    </div>
  );
}
