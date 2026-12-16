import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export function Skeleton({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse bg-surface-hover rounded-sm", className)}
      {...props}
    >
      {children ? <div className="invisible">{children}</div> : null}
    </div>
  );
}
