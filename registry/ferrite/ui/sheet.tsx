"use client";

import { Dialog as BaseSheet } from "@base-ui-components/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import type * as React from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { dialogCloseStyles } from "@/registry/ferrite/ui/dialog";
import { overlayBackdropStyles } from "@/registry/ferrite/lib/popup-styles";

export const sheetContentVariants = cva(
  "fixed z-[var(--frte-z-modal)] flex flex-col overflow-hidden border-border bg-surface-overlay text-fg shadow-lg outline-none transition-transform duration-[var(--frte-duration-overlay)] ease-[var(--frte-ease)]",
  {
    variants: {
      side: {
        left: "inset-y-0 left-0 w-[480px] max-w-full border-r data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full",
        right:
          "inset-y-0 right-0 w-[480px] max-w-full border-l data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full",
        top: "inset-x-0 top-0 h-[400px] max-h-full border-b data-[starting-style]:-translate-y-full data-[ending-style]:-translate-y-full",
        bottom:
          "inset-x-0 bottom-0 h-[400px] max-h-full border-t data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full",
      },
    },
    defaultVariants: { side: "right" },
  },
);

function Sheet(props: React.ComponentProps<typeof BaseSheet.Root>) {
  return <BaseSheet.Root data-slot="sheet" {...props} />;
}

function SheetTrigger(props: React.ComponentProps<typeof BaseSheet.Trigger>) {
  return <BaseSheet.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose(props: React.ComponentProps<typeof BaseSheet.Close>) {
  return <BaseSheet.Close data-slot="sheet-close" {...props} />;
}

type SheetContentProps = React.ComponentProps<typeof BaseSheet.Popup> &
  VariantProps<typeof sheetContentVariants> & { showCloseButton?: boolean };

function SheetContent({
  className,
  side,
  showCloseButton = true,
  children,
  ...props
}: SheetContentProps) {
  return (
    <BaseSheet.Portal data-slot="sheet-portal">
      <BaseSheet.Backdrop data-slot="sheet-overlay" className={overlayBackdropStyles} />
      <BaseSheet.Popup
        data-slot="sheet-content"
        className={cn(sheetContentVariants({ side }), className)}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <BaseSheet.Close
            data-slot="sheet-close-button"
            className={dialogCloseStyles}
            aria-label="Close"
          >
            <X size={16} />
          </BaseSheet.Close>
        ) : null}
      </BaseSheet.Popup>
    </BaseSheet.Portal>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "flex shrink-0 flex-col gap-1 border-b border-border bg-surface-raised px-3 py-2 pr-10",
        className,
      )}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex shrink-0 items-center justify-end gap-2 border-t border-border bg-surface-raised px-3 py-2",
        className,
      )}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof BaseSheet.Title>) {
  return (
    <BaseSheet.Title
      data-slot="sheet-title"
      className={cn("text-title font-semibold text-fg", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof BaseSheet.Description>) {
  return (
    <BaseSheet.Description
      data-slot="sheet-description"
      className={cn("text-body text-fg-muted", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
