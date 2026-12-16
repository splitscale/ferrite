import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { Separator } from "@/registry/ferrite/ui/separator";

export const itemVariants = cva(
  "flex flex-wrap items-center gap-3 rounded-md border border-transparent text-body outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus [a&]:hover:bg-surface-hover [a&]:cursor-pointer",
  {
    variants: {
      variant: {
        default: "",
        outline: "border-border",
        muted: "bg-surface-hover",
      },
      size: {
        default: "p-3",
        sm: "px-3 py-2",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ItemProps = ComponentProps<"div"> & VariantProps<typeof itemVariants>;

export function Item({ className, variant, size, ...props }: ItemProps) {
  return <div data-slot="item" className={cn(itemVariants({ variant, size }), className)} {...props} />;
}

export function ItemGroup({ className, ...props }: ComponentProps<"div">) {
  return <div role="list" data-slot="item-group" className={cn("flex flex-col", className)} {...props} />;
}

export function ItemSeparator({ className, ...props }: ComponentProps<typeof Separator>) {
  return <Separator data-slot="item-separator" className={cn("my-0", className)} {...props} />;
}

export const itemMediaVariants = cva("flex shrink-0 items-center justify-center gap-2 text-fg-muted [&_svg]:pointer-events-none", {
  variants: {
    variant: {
      default: "bg-transparent",
      icon: "size-8 rounded-sm border border-border bg-surface-hover [&_svg:not([class*='size-'])]:size-4",
      image: "size-10 overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover",
    },
  },
  defaultVariants: { variant: "default" },
});

export function ItemMedia({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return <div data-slot="item-media" className={cn(itemMediaVariants({ variant }), className)} {...props} />;
}

export function ItemContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-content" className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)} {...props} />;
}

export function ItemTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn("flex w-fit items-center gap-2 text-body font-medium leading-snug", className)}
      {...props}
    />
  );
}

export function ItemDescription({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="item-description" className={cn("line-clamp-2 text-body-sm text-fg-muted", className)} {...props} />;
}

export function ItemActions({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-actions" className={cn("flex items-center gap-2", className)} {...props} />;
}

export function ItemHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="item-header" className={cn("flex basis-full items-center justify-between gap-2", className)} {...props} />
  );
}

export function ItemFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="item-footer" className={cn("flex basis-full items-center justify-between gap-2", className)} {...props} />
  );
}
