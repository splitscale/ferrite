import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";

export function ObjectList({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="object-list" className={cn("-mx-2 flex flex-col gap-px", className)} {...props} />;
}
