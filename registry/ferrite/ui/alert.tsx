import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import type { Intent } from "@/registry/ferrite/lib/props";

const ICON_SIZE = 16;

const DEFAULT_ICONS: Record<Intent, ReactNode> = {
  none: null,
  primary: <Info size={ICON_SIZE} aria-hidden="true" />,
  success: <CircleCheck size={ICON_SIZE} aria-hidden="true" />,
  warning: <TriangleAlert size={ICON_SIZE} aria-hidden="true" />,
  danger: <CircleAlert size={ICON_SIZE} aria-hidden="true" />,
};

export const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-md border px-3 py-2 text-body has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-2 [&>svg]:size-4 [&>svg]:translate-y-0.5",
  {
    variants: {
      intent: {
        none: "border-border bg-surface-raised text-fg [&>svg]:text-fg-muted",
        primary: "border-transparent bg-primary-subtle text-fg [&>svg]:text-primary-text",
        success: "border-transparent bg-success-subtle text-fg [&>svg]:text-success-text",
        warning: "border-transparent bg-warning-subtle text-fg [&>svg]:text-warning-text",
        danger: "border-transparent bg-danger-subtle text-fg [&>svg]:text-danger-text",
      },
    },
    defaultVariants: { intent: "none" },
  },
);

export type AlertProps = ComponentProps<"div"> & VariantProps<typeof alertVariants>;

export function Alert({ className, intent = "none", children, ...props }: AlertProps) {
  const resolvedIntent = intent ?? "none";
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ intent }), className)}
      {...props}
    >
      {DEFAULT_ICONS[resolvedIntent]}
      {children}
    </div>
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 line-clamp-1 min-h-4 font-medium", className)}
      {...props}
    />
  );
}

export function AlertDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("col-start-2 grid justify-items-start gap-1 text-body-sm text-fg-muted", className)}
      {...props}
    />
  );
}
