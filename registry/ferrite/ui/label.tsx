import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex select-none items-center gap-2 text-body font-medium text-fg peer-disabled:cursor-not-allowed peer-disabled:text-fg-disabled group-data-[disabled=true]:text-fg-disabled",
        className,
      )}
      {...props}
    />
  );
}
