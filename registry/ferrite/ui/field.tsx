import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { Label } from "@/registry/ferrite/ui/label";

export function FieldSet({ className, ...props }: ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn("flex flex-col gap-[var(--frte-gap)]", className)}
      {...props}
    />
  );
}

export const fieldLegendVariants = cva("font-medium text-fg", {
  variants: {
    variant: {
      legend: "mb-2 text-body-lg",
      label: "mb-1 text-body",
    },
  },
  defaultVariants: { variant: "legend" },
});

export function FieldLegend({
  className,
  variant,
  ...props
}: ComponentProps<"legend"> & VariantProps<typeof fieldLegendVariants>) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant ?? "legend"}
      className={cn(fieldLegendVariants({ variant }), className)}
      {...props}
    />
  );
}

export function FieldGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn("group/field-group flex w-full flex-col gap-[var(--frte-gap)]", className)}
      {...props}
    />
  );
}

export const fieldVariants = cva("group/field flex w-full gap-1.5 data-[invalid=true]:text-danger-text", {
  variants: {
    orientation: {
      vertical: "flex-col [&>*]:w-full",
      horizontal:
        "flex-row items-center [&>[data-slot=field-label]]:flex-auto has-[>[data-slot=field-content]]:items-start",
      responsive:
        "flex-col [&>*]:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:[&>*]:w-auto",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

export function Field({
  className,
  orientation,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation ?? "vertical"}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  );
}

export function FieldContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn("group/field-content flex flex-1 flex-col gap-1", className)}
      {...props}
    />
  );
}

export function FieldLabel({ className, ...props }: ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label w-fit leading-snug has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-border has-[>[data-slot=field]]:bg-surface-raised has-[>[data-slot=field]]:p-[var(--frte-panel-padding)] has-[>[data-slot=field]]:transition-colors has-[>[data-slot=field]]:hover:bg-surface-hover has-data-[checked]:border-primary has-data-[checked]:bg-surface-selected",
        className,
      )}
      {...props}
    />
  );
}

export function FieldTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="field-title"
      className={cn("flex w-fit items-center gap-2 text-body font-medium leading-snug text-fg", className)}
      {...props}
    />
  );
}

export function FieldDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn("text-body-sm font-normal text-fg-muted", className)}
      {...props}
    />
  );
}

export function FieldSeparator({ className, children, ...props }: ComponentProps<"div"> & { children?: ReactNode }) {
  return (
    <div
      data-slot="field-separator"
      className={cn("relative flex h-4 items-center text-body-sm text-fg-muted", className)}
      {...props}
    >
      <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
      {children ? (
        <span className="relative mx-auto bg-surface px-2" data-slot="field-separator-content">
          {children}
        </span>
      ) : null}
    </div>
  );
}

export function FieldError({ className, children, ...props }: ComponentProps<"div">) {
  if (!children) return null;
  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("text-body-sm font-normal text-danger-text", className)}
      {...props}
    >
      {children}
    </div>
  );
}
