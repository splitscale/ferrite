"use client";

import { Autocomplete as BaseAutocomplete } from "@base-ui-components/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui-components/react/dialog";
import { Search } from "lucide-react";
import type * as React from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { Kbd } from "@/registry/ferrite/ui/kbd";
import { itemStyles, overlayBackdropStyles, popupMotion, popupSurface } from "@/registry/ferrite/lib/popup-styles";

type CommandProps = Omit<BaseAutocomplete.Root.Props<unknown>, "open" | "children"> &
  Pick<React.ComponentProps<"div">, "className" | "children">;

function Command({ className, children, ...props }: CommandProps) {
  return (
    <BaseAutocomplete.Root open {...props}>
      <div
        data-slot="command"
        className={cn("flex w-full flex-col overflow-hidden rounded-lg bg-surface-overlay text-fg", className)}
      >
        {children}
      </div>
    </BaseAutocomplete.Root>
  );
}

function CommandInput({ className, ...props }: React.ComponentProps<typeof BaseAutocomplete.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="flex items-center gap-2 border-b border-border px-3">
      <Search className="size-4 shrink-0 text-fg-muted" />
      <BaseAutocomplete.Input
        data-slot="command-input"
        className={cn(
          "h-[var(--frte-control-height-lg)] w-full bg-transparent text-body text-fg outline-none placeholder:text-fg-muted disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </div>
  );
}

function CommandList({ className, ...props }: React.ComponentProps<typeof BaseAutocomplete.List>) {
  return (
    <BaseAutocomplete.List
      data-slot="command-list"
      className={cn("max-h-80 overflow-y-auto p-1 data-[empty]:hidden", className)}
      {...props}
    />
  );
}

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof BaseAutocomplete.Empty>) {
  return (
    <BaseAutocomplete.Empty
      data-slot="command-empty"
      className={cn("px-2 py-6 text-center text-body text-fg-muted empty:hidden", className)}
      {...props}
    />
  );
}

type CommandGroupProps = React.ComponentProps<typeof BaseAutocomplete.Group> & {
  heading?: React.ReactNode;
};

function CommandGroup({ className, heading, children, ...props }: CommandGroupProps) {
  return (
    <BaseAutocomplete.Group data-slot="command-group" className={cn("py-1", className)} {...props}>
      {heading ? (
        <BaseAutocomplete.GroupLabel
          data-slot="command-group-heading"
          className="px-2 py-1 text-2xs font-medium text-fg-muted"
        >
          {heading}
        </BaseAutocomplete.GroupLabel>
      ) : null}
      {children}
    </BaseAutocomplete.Group>
  );
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof BaseAutocomplete.Item>) {
  return (
    <BaseAutocomplete.Item
      data-slot="command-item"
      className={cn(itemStyles, "data-[highlighted]:bg-surface-hover", className)}
      {...props}
    />
  );
}

function CommandSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="command-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function CommandShortcut({ className, ...props }: React.ComponentProps<typeof Kbd>) {
  return <Kbd data-slot="command-shortcut" className={cn("ml-auto", className)} {...props} />;
}

type CommandDialogProps = Omit<React.ComponentProps<typeof BaseDialog.Root>, "children"> &
  Pick<React.ComponentProps<"div">, "className" | "children">;

function CommandDialog({ className, children, ...props }: CommandDialogProps) {
  return (
    <BaseDialog.Root {...props}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop data-slot="command-dialog-overlay" className={overlayBackdropStyles} />
        <BaseDialog.Popup
          data-slot="command-dialog"
          className={cn(
            popupSurface,
            popupMotion,
            "fixed left-1/2 top-[20vh] z-[var(--frte-z-modal)] w-[calc(100vw-2rem)] max-w-[640px] -translate-x-1/2 overflow-hidden shadow-lg",
            className,
          )}
        >
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
  CommandDialog,
};
