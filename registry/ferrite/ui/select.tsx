"use client";

import { Select as BaseSelect } from "@base-ui-components/react/select";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type * as React from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { itemStyles, popupMotion, popupSurface } from "@/registry/ferrite/lib/popup-styles";

const DEFAULT_SIDE_OFFSET = 4;

export const selectTriggerVariants = cva(
  "inline-flex w-full min-w-0 cursor-pointer select-none items-center justify-between gap-2 rounded-sm border border-border-strong bg-surface-raised px-2 text-body text-fg outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] hover:bg-surface-hover active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus data-[popup-open]:bg-surface-hover data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:text-fg-disabled [&_svg]:shrink-0",
  {
    variants: {
      size: {
        default: "h-[var(--frte-control-height-md)]",
        sm: "h-[var(--frte-control-height-sm)]",
        lg: "h-[var(--frte-control-height-lg)] px-3",
      },
    },
    defaultVariants: { size: "default" },
  },
);

function Select<Value, Multiple extends boolean | undefined = false>(
  props: BaseSelect.Root.Props<Value, Multiple>,
) {
  return <BaseSelect.Root {...props} />;
}

function SelectGroup({ className, ...props }: React.ComponentProps<typeof BaseSelect.Group>) {
  return <BaseSelect.Group data-slot="select-group" className={cn("py-1", className)} {...props} />;
}

function SelectValue({ className, ...props }: React.ComponentProps<typeof BaseSelect.Value>) {
  return (
    <BaseSelect.Value
      data-slot="select-value"
      className={cn("truncate data-[placeholder]:text-fg-muted", className)}
      {...props}
    />
  );
}

type SelectTriggerProps = React.ComponentProps<typeof BaseSelect.Trigger> &
  VariantProps<typeof selectTriggerVariants>;

function SelectTrigger({ className, size, children, ...props }: SelectTriggerProps) {
  return (
    <BaseSelect.Trigger
      data-slot="select-trigger"
      className={cn(selectTriggerVariants({ size }), className)}
      {...props}
    >
      {children}
      <BaseSelect.Icon className="text-fg-muted">
        <ChevronDown className="size-3.5" />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

type SelectContentProps = React.ComponentProps<typeof BaseSelect.Popup> &
  Pick<React.ComponentProps<typeof BaseSelect.Positioner>, "side" | "align" | "sideOffset" | "alignItemWithTrigger">;

function SelectContent({
  className,
  children,
  side,
  align,
  sideOffset = DEFAULT_SIDE_OFFSET,
  alignItemWithTrigger = false,
  ...props
}: SelectContentProps) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner
        data-slot="select-positioner"
        className="z-[var(--frte-z-dropdown)]"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignItemWithTrigger={alignItemWithTrigger}
      >
        <BaseSelect.Popup
          data-slot="select-content"
          className={cn(
            popupSurface,
            popupMotion,
            "max-h-[min(var(--available-height),20rem)] min-w-[var(--anchor-width)] overflow-y-auto p-1",
            className,
          )}
          {...props}
        >
          <SelectScrollUpButton />
          <BaseSelect.List>{children}</BaseSelect.List>
          <SelectScrollDownButton />
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof BaseSelect.GroupLabel>) {
  return (
    <BaseSelect.GroupLabel
      data-slot="select-label"
      className={cn("px-2 py-1 text-2xs font-medium text-fg-muted", className)}
      {...props}
    />
  );
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof BaseSelect.Item>) {
  return (
    <BaseSelect.Item
      data-slot="select-item"
      className={cn(itemStyles, "justify-between data-[highlighted]:bg-surface-hover", className)}
      {...props}
    >
      <BaseSelect.ItemText className="truncate">{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator>
        <Check className="size-3.5" />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

function SelectSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="select-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

const SCROLL_BUTTON_STYLES =
  "flex h-5 w-full cursor-default items-center justify-center text-fg-muted";

function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof BaseSelect.ScrollUpArrow>) {
  return (
    <BaseSelect.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(SCROLL_BUTTON_STYLES, className)}
      {...props}
    >
      <ChevronUp className="size-3.5" />
    </BaseSelect.ScrollUpArrow>
  );
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof BaseSelect.ScrollDownArrow>) {
  return (
    <BaseSelect.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(SCROLL_BUTTON_STYLES, className)}
      {...props}
    >
      <ChevronDown className="size-3.5" />
    </BaseSelect.ScrollDownArrow>
  );
}

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};
