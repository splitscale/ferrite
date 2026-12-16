"use client";

import { Popover as BasePopover } from "@base-ui-components/react/popover";
import type * as React from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { popupMotion, popupSurface } from "@/registry/ferrite/lib/popup-styles";

const DEFAULT_SIDE_OFFSET = 6;

function Popover(props: React.ComponentProps<typeof BasePopover.Root>) {
  return <BasePopover.Root data-slot="popover" {...props} />;
}

function PopoverTrigger(props: React.ComponentProps<typeof BasePopover.Trigger>) {
  return <BasePopover.Trigger data-slot="popover-trigger" {...props} />;
}

type PopoverContentProps = React.ComponentProps<typeof BasePopover.Popup> &
  Pick<
    React.ComponentProps<typeof BasePopover.Positioner>,
    "side" | "align" | "sideOffset" | "alignOffset"
  >;

function PopoverContent({
  className,
  side,
  align,
  sideOffset = DEFAULT_SIDE_OFFSET,
  alignOffset,
  ...props
}: PopoverContentProps) {
  return (
    <BasePopover.Portal data-slot="popover-portal">
      <BasePopover.Positioner
        data-slot="popover-positioner"
        className="z-[var(--frte-z-popover)]"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <BasePopover.Popup
          data-slot="popover-content"
          className={cn(popupSurface, popupMotion, "w-72 p-3", className)}
          {...props}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

function PopoverTitle({ className, ...props }: React.ComponentProps<typeof BasePopover.Title>) {
  return (
    <BasePopover.Title
      data-slot="popover-title"
      className={cn("text-body font-semibold text-fg", className)}
      {...props}
    />
  );
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<typeof BasePopover.Description>) {
  return (
    <BasePopover.Description
      data-slot="popover-description"
      className={cn("text-body-sm text-fg-muted", className)}
      {...props}
    />
  );
}

export { Popover, PopoverTrigger, PopoverContent, PopoverTitle, PopoverDescription };
