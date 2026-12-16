"use client";

import { Combobox as BaseCombobox } from "@base-ui-components/react/combobox";
import { Check, ChevronDown, X } from "lucide-react";
import type * as React from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { inputVariants } from "@/registry/ferrite/ui/input";
import { itemStyles, popupMotion, popupSurface } from "@/registry/ferrite/lib/popup-styles";

const DEFAULT_SIDE_OFFSET = 4;

function Combobox<Value, Multiple extends boolean | undefined = false>(
  props: BaseCombobox.Root.Props<Value, Multiple>,
) {
  return <BaseCombobox.Root {...props} />;
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof BaseCombobox.Trigger>) {
  return (
    <BaseCombobox.Trigger
      data-slot="combobox-trigger"
      className={cn(
        "inline-flex size-[var(--frte-control-height-sm)] cursor-pointer items-center justify-center rounded-sm text-fg-muted outline-none hover:bg-surface-hover active:bg-surface-active focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children ?? <ChevronDown className="size-3.5" />}
    </BaseCombobox.Trigger>
  );
}

type ComboboxInputProps = React.ComponentProps<typeof BaseCombobox.Input> & {
  showTrigger?: boolean;
};

function ComboboxInput({ className, showTrigger = true, disabled, ...props }: ComboboxInputProps) {
  return (
    <div data-slot="combobox-input-group" className="relative flex w-full items-center">
      <BaseCombobox.Input
        data-slot="combobox-input"
        disabled={disabled}
        className={cn(inputVariants(), showTrigger ? "pr-8" : "", className)}
        {...props}
      />
      {showTrigger ? (
        <ComboboxTrigger disabled={disabled} className="absolute right-0.5" aria-label="Toggle options" />
      ) : null}
    </div>
  );
}

type ComboboxContentProps = React.ComponentProps<typeof BaseCombobox.Popup> &
  Pick<React.ComponentProps<typeof BaseCombobox.Positioner>, "side" | "align" | "sideOffset" | "alignOffset">;

function ComboboxContent({
  className,
  side,
  align,
  sideOffset = DEFAULT_SIDE_OFFSET,
  alignOffset,
  ...props
}: ComboboxContentProps) {
  return (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner
        data-slot="combobox-positioner"
        className="z-[var(--frte-z-dropdown)]"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <BaseCombobox.Popup
          data-slot="combobox-content"
          className={cn(
            popupSurface,
            popupMotion,
            "flex max-h-[min(var(--available-height),20rem)] min-w-[var(--anchor-width)] flex-col overflow-hidden",
            className,
          )}
          {...props}
        />
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}

function ComboboxList({ className, ...props }: React.ComponentProps<typeof BaseCombobox.List>) {
  return (
    <BaseCombobox.List
      data-slot="combobox-list"
      className={cn("min-h-0 flex-1 overflow-y-auto p-1 data-[empty]:hidden", className)}
      {...props}
    />
  );
}

function ComboboxItem({ className, children, ...props }: React.ComponentProps<typeof BaseCombobox.Item>) {
  return (
    <BaseCombobox.Item
      data-slot="combobox-item"
      className={cn(itemStyles, "justify-between data-[highlighted]:bg-surface-hover", className)}
      {...props}
    >
      {children}
      <BaseCombobox.ItemIndicator>
        <Check className="size-3.5" />
      </BaseCombobox.ItemIndicator>
    </BaseCombobox.Item>
  );
}

function ComboboxEmpty({ className, ...props }: React.ComponentProps<typeof BaseCombobox.Empty>) {
  return (
    <BaseCombobox.Empty
      data-slot="combobox-empty"
      className={cn("px-2 py-3 text-center text-body text-fg-muted empty:hidden", className)}
      {...props}
    />
  );
}

function ComboboxGroup({ className, ...props }: React.ComponentProps<typeof BaseCombobox.Group>) {
  return <BaseCombobox.Group data-slot="combobox-group" className={cn("py-1", className)} {...props} />;
}

function ComboboxLabel({ className, ...props }: React.ComponentProps<typeof BaseCombobox.GroupLabel>) {
  return (
    <BaseCombobox.GroupLabel
      data-slot="combobox-label"
      className={cn("px-2 py-1 text-2xs font-medium text-fg-muted", className)}
      {...props}
    />
  );
}

function ComboboxSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function ComboboxChips({ className, ...props }: React.ComponentProps<typeof BaseCombobox.Chips>) {
  return (
    <BaseCombobox.Chips
      data-slot="combobox-chips"
      className={cn(
        "flex min-h-[var(--frte-control-height-md)] w-full flex-wrap items-center gap-1 rounded-sm border border-border-strong bg-surface-raised px-1 py-0.5 text-body text-fg focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-focus",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxChip({ className, children, ...props }: React.ComponentProps<typeof BaseCombobox.Chip>) {
  return (
    <BaseCombobox.Chip
      data-slot="combobox-chip"
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-xs bg-surface-hover pl-1.5 pr-0.5 text-body-sm text-fg outline-none data-[highlighted]:bg-surface-active",
        className,
      )}
      {...props}
    >
      {children}
      <BaseCombobox.ChipRemove
        data-slot="combobox-chip-remove"
        aria-label="Remove"
        className="inline-flex size-4 cursor-pointer items-center justify-center rounded-xs text-fg-muted outline-none hover:bg-surface-active focus-visible:outline-2 focus-visible:outline-focus"
      >
        <X className="size-3" />
      </BaseCombobox.ChipRemove>
    </BaseCombobox.Chip>
  );
}

function ComboboxValue(props: React.ComponentProps<typeof BaseCombobox.Value>) {
  return <BaseCombobox.Value {...props} />;
}

function ComboboxChipsInput({ className, ...props }: React.ComponentProps<typeof BaseCombobox.Input>) {
  return (
    <BaseCombobox.Input
      data-slot="combobox-chips-input"
      className={cn(
        "h-5 min-w-16 flex-1 border-0 bg-transparent px-1 text-body text-fg outline-none placeholder:text-fg-muted",
        className,
      )}
      {...props}
    />
  );
}

export {
  Combobox,
  ComboboxValue,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
};
