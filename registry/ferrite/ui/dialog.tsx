"use client";

import { Dialog as BaseDialog } from "@base-ui-components/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import type * as React from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { overlayBackdropStyles } from "@/registry/ferrite/lib/popup-styles";

export const dialogContentVariants = cva(
  "fixed left-1/2 top-1/2 z-[var(--frte-z-modal)] flex max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border border-border bg-surface-overlay text-fg shadow-lg outline-none transition-[opacity,transform] duration-[var(--frte-duration-overlay)] ease-[var(--frte-ease)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
  {
    variants: {
      size: {
        sm: "max-w-[480px]",
        default: "max-w-[640px]",
        lg: "max-w-[960px]",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export const dialogCloseStyles =
  "absolute right-2 top-2 inline-flex size-[var(--frte-control-height-sm)] cursor-pointer items-center justify-center rounded-sm text-fg-muted outline-none hover:bg-surface-hover hover:text-fg active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";

function Dialog(props: React.ComponentProps<typeof BaseDialog.Root>) {
  return <BaseDialog.Root data-slot="dialog" {...props} />;
}

function DialogTrigger(props: React.ComponentProps<typeof BaseDialog.Trigger>) {
  return <BaseDialog.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal(props: React.ComponentProps<typeof BaseDialog.Portal>) {
  return <BaseDialog.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose(props: React.ComponentProps<typeof BaseDialog.Close>) {
  return <BaseDialog.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof BaseDialog.Backdrop>) {
  return (
    <BaseDialog.Backdrop
      data-slot="dialog-overlay"
      className={cn(overlayBackdropStyles, className)}
      {...props}
    />
  );
}

type DialogContentProps = React.ComponentProps<typeof BaseDialog.Popup> &
  VariantProps<typeof dialogContentVariants> & { showCloseButton?: boolean };

function DialogContent({
  className,
  size,
  showCloseButton = true,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <BaseDialog.Popup
        data-slot="dialog-content"
        className={cn(dialogContentVariants({ size }), className)}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <BaseDialog.Close
            data-slot="dialog-close-button"
            className={dialogCloseStyles}
            aria-label="Close"
          >
            <X size={16} />
          </BaseDialog.Close>
        ) : null}
      </BaseDialog.Popup>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex shrink-0 flex-col gap-1 border-b border-border bg-surface-raised px-3 py-2 pr-10",
        className,
      )}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex shrink-0 items-center justify-end gap-2 border-t border-border bg-surface-raised px-3 py-2",
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      data-slot="dialog-title"
      className={cn("text-title font-semibold text-fg", className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      data-slot="dialog-description"
      className={cn("text-body text-fg-muted", className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
};
