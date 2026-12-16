import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { Button, type ButtonProps } from "@/registry/ferrite/ui/button";
import { Input } from "@/registry/ferrite/ui/input";
import { Textarea } from "@/registry/ferrite/ui/textarea";

const FOCUS_RING =
  "has-[[data-slot=input-group-control]:focus-visible]:outline-2 has-[[data-slot=input-group-control]:focus-visible]:outline-offset-1 has-[[data-slot=input-group-control]:focus-visible]:outline-focus";

export const inputGroupVariants = cva(
  `group/input-group relative flex min-w-0 w-full items-center rounded-sm border bg-surface-raised text-body text-fg transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] outline-none ${FOCUS_RING} has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:opacity-50 has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col`,
  {
    variants: {
      intent: {
        none: "border-border-strong",
        primary: "border-primary",
        success: "border-success",
        warning: "border-warning",
        danger: "border-danger",
      },
      size: {
        default: "h-[var(--frte-control-height-md)]",
        sm: "h-[var(--frte-control-height-sm)]",
        lg: "h-[var(--frte-control-height-lg)]",
      },
    },
    defaultVariants: { intent: "none", size: "default" },
  },
);

export function InputGroup({
  className,
  intent,
  size,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof inputGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group"
      className={cn(inputGroupVariants({ intent, size }), className)}
      {...props}
    />
  );
}

export const inputGroupAddonVariants = cva(
  "flex h-auto shrink-0 cursor-text select-none items-center justify-center gap-1.5 text-body text-fg-muted [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      align: {
        "inline-start": "order-first pl-2",
        "inline-end": "order-last pr-2",
        "block-start": "order-first w-full justify-start px-2 pt-1.5",
        "block-end": "order-last w-full justify-start px-2 pb-1.5",
      },
    },
    defaultVariants: { align: "inline-start" },
  },
);

export function InputGroupAddon({
  className,
  align,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align ?? "inline-start"}
      className={cn(inputGroupAddonVariants({ align }), className)}
      {...props}
    />
  );
}

export function InputGroupButton({
  className,
  variant = "ghost",
  size = "sm",
  ...props
}: Omit<ButtonProps, "nativeButton">) {
  return (
    <Button
      data-slot="input-group-button"
      type="button"
      variant={variant}
      size={size}
      className={cn("h-5 px-1.5 text-body-sm", className)}
      {...props}
    />
  );
}

export function InputGroupText({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn("flex items-center gap-2 text-body text-fg-muted [&_svg]:size-3.5", className)}
      {...props}
    />
  );
}

export function InputGroupInput({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "h-full flex-1 rounded-none border-0 bg-transparent px-2 outline-none focus-visible:outline-none",
        className,
      )}
      {...props}
    />
  );
}

export function InputGroupTextarea({ className, ...props }: ComponentProps<typeof Textarea>) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent outline-none focus-visible:outline-none",
        className,
      )}
      {...props}
    />
  );
}
