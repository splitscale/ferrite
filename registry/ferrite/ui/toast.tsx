import { Toast as BaseToast } from "@base-ui-components/react/toast";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import type * as React from "react";
import { cn } from "@/registry/ferrite/lib/cn";
import type { Intent } from "@/registry/ferrite/lib/props";

const DEFAULT_TIMEOUT_MS = 5000;
const NO_AUTO_DISMISS_MS = 0;
const TOAST_LIMIT = 5;

export type ToastPosition =
  | "top"
  | "top-left"
  | "top-right"
  | "bottom"
  | "bottom-left"
  | "bottom-right";

export interface ToastOptions {
  title?: React.ReactNode;
  description?: React.ReactNode;
  intent?: Intent;
  action?: { label: React.ReactNode; onClick: () => void };
  timeout?: number;
}

const toastManager = BaseToast.createToastManager();

export const toastVariants = cva(
  "pointer-events-auto flex w-full items-start gap-2 rounded-lg border p-3 text-body shadow-md transition-[opacity,transform] duration-[var(--frte-duration-overlay)] ease-[var(--frte-ease)] data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
  {
    variants: {
      intent: {
        none: "border-border bg-surface-overlay text-fg",
        primary: "border-transparent bg-primary text-on-intent",
        success: "border-transparent bg-success text-on-intent",
        warning: "border-transparent bg-warning text-on-warning",
        danger: "border-transparent bg-danger text-on-intent",
      },
    },
    defaultVariants: { intent: "none" },
  },
);

export const toasterVariants = cva(
  "pointer-events-none fixed z-[var(--frte-z-toast)] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-2",
  {
    variants: {
      position: {
        top: "left-1/2 top-4 -translate-x-1/2",
        "top-left": "left-4 top-4",
        "top-right": "right-4 top-4",
        bottom: "bottom-4 left-1/2 -translate-x-1/2",
        "bottom-left": "bottom-4 left-4",
        "bottom-right": "bottom-4 right-4",
      },
    },
    defaultVariants: { position: "top" },
  },
);

function resolveTimeout({ intent, timeout }: Pick<ToastOptions, "intent" | "timeout">) {
  if (timeout !== undefined) return timeout;
  return intent === "danger" ? NO_AUTO_DISMISS_MS : DEFAULT_TIMEOUT_MS;
}

function useToast() {
  return {
    toast: ({ title, description, intent = "none", action, timeout }: ToastOptions) =>
      toastManager.add({
        title,
        description,
        type: intent,
        timeout: resolveTimeout({ intent, timeout }),
        priority: intent === "danger" ? "high" : "low",
        actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
      }),
    dismiss: (id: string) => toastManager.close(id),
  };
}

function ToastList() {
  const { toasts } = BaseToast.useToastManager();

  return toasts.map((item) => (
    <BaseToast.Root
      key={item.id}
      toast={item}
      data-slot="toast"
      className={toastVariants({ intent: item.type as Intent })}
    >
      <BaseToast.Content className="flex min-w-0 flex-1 flex-col gap-1">
        <BaseToast.Title data-slot="toast-title" className="font-semibold" />
        <BaseToast.Description data-slot="toast-description" className="text-body-sm opacity-90" />
        {item.actionProps ? (
          <BaseToast.Action
            data-slot="toast-action"
            className="mt-1 self-start rounded-sm border border-current px-2 py-0.5 text-body-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-focus"
          />
        ) : null}
      </BaseToast.Content>
      <BaseToast.Close
        data-slot="toast-close"
        aria-label="Dismiss"
        className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm opacity-80 outline-none hover:opacity-100 focus-visible:outline-2 focus-visible:outline-focus"
      >
        <X size={14} />
      </BaseToast.Close>
    </BaseToast.Root>
  ));
}

function Toaster({
  position,
  className,
}: {
  position?: ToastPosition;
  className?: string;
}) {
  return (
    <BaseToast.Provider toastManager={toastManager} limit={TOAST_LIMIT}>
      <BaseToast.Portal>
        <BaseToast.Viewport
          data-slot="toaster"
          className={cn(toasterVariants({ position }), className)}
        >
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

export { Toaster, useToast };
