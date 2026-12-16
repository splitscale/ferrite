"use client";

import { Tooltip as BaseTooltip } from "@base-ui-components/react/tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/registry/ferrite/lib/utils";

const DEFAULT_SIDE_OFFSET = 6;

export const tooltipContentVariants = cva(
  "origin-[var(--transform-origin)] rounded-sm px-2 py-1 text-body-sm shadow-md transition-opacity duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
  {
    variants: {
      intent: {
        none: "bg-fg text-surface",
        primary: "bg-primary text-on-intent",
        success: "bg-success text-on-intent",
        warning: "bg-warning text-on-warning",
        danger: "bg-danger text-on-intent",
      },
    },
    defaultVariants: { intent: "none" },
  },
);

function TooltipProvider(props: React.ComponentProps<typeof BaseTooltip.Provider>) {
  return <BaseTooltip.Provider {...props} />;
}

function Tooltip(props: React.ComponentProps<typeof BaseTooltip.Root>) {
  return <BaseTooltip.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger(props: React.ComponentProps<typeof BaseTooltip.Trigger>) {
  return <BaseTooltip.Trigger data-slot="tooltip-trigger" {...props} />;
}

type TooltipContentProps = React.ComponentProps<typeof BaseTooltip.Popup> &
  VariantProps<typeof tooltipContentVariants> &
  Pick<React.ComponentProps<typeof BaseTooltip.Positioner>, "side" | "align" | "sideOffset">;

function TooltipContent({
  className,
  intent,
  side,
  align,
  sideOffset = DEFAULT_SIDE_OFFSET,
  ...props
}: TooltipContentProps) {
  return (
    <BaseTooltip.Portal data-slot="tooltip-portal">
      <BaseTooltip.Positioner
        data-slot="tooltip-positioner"
        className="z-[var(--frte-z-popover)]"
        side={side}
        align={align}
        sideOffset={sideOffset}
      >
        <BaseTooltip.Popup
          data-slot="tooltip-content"
          className={cn(tooltipContentVariants({ intent }), className)}
          {...props}
        />
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

export { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent };
