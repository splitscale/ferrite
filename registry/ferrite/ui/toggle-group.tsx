import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui-components/react/toggle-group";
import type { VariantProps } from "class-variance-authority";
import { createContext, use, type ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/cn";
import { Toggle, type toggleVariants } from "./toggle";

type ToggleGroupContextValue = VariantProps<typeof toggleVariants>;

const ToggleGroupContext = createContext<ToggleGroupContextValue>({});

export function ToggleGroup({
  className,
  variant,
  intent,
  size,
  children,
  ...props
}: ComponentProps<typeof ToggleGroupPrimitive> & ToggleGroupContextValue) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      className={cn("inline-flex w-fit items-center data-[orientation=vertical]:flex-col", className)}
      {...props}
    >
      <ToggleGroupContext value={{ variant, intent, size }}>{children}</ToggleGroupContext>
    </ToggleGroupPrimitive>
  );
}

export function ToggleGroupItem({
  className,
  variant,
  intent,
  size,
  ...props
}: ComponentProps<typeof Toggle>) {
  const context = use(ToggleGroupContext);
  return (
    <Toggle
      data-slot="toggle-group-item"
      variant={variant ?? context.variant}
      intent={intent ?? context.intent}
      size={size ?? context.size}
      className={cn(
        "relative rounded-none first:rounded-l-sm last:rounded-r-sm focus-visible:z-10 not-first:-ml-px",
        className,
      )}
      {...props}
    />
  );
}
