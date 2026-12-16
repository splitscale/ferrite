import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export function Navbar({
  className,
  fixedToTop = false,
  ...props
}: ComponentProps<"nav"> & { fixedToTop?: boolean }) {
  return (
    <nav
      data-slot="navbar"
      className={cn(
        "flex h-12 w-full items-center gap-2 border-b border-border bg-surface-raised px-3 text-fg",
        fixedToTop && "fixed inset-x-0 top-0 z-10",
        className,
      )}
      {...props}
    />
  );
}

export const navbarGroupVariants = cva("flex h-full items-center gap-2", {
  variants: {
    align: { left: "mr-auto", right: "ml-auto" },
  },
  defaultVariants: { align: "left" },
});

export function NavbarGroup({
  className,
  align,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof navbarGroupVariants>) {
  return <div data-slot="navbar-group" className={cn(navbarGroupVariants({ align }), className)} {...props} />;
}

export function NavbarHeading({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="navbar-heading" className={cn("mr-2 text-title font-medium", className)} {...props} />;
}

export function NavbarSeparator({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="navbar-separator"
      role="separator"
      aria-orientation="vertical"
      className={cn("mx-1 h-5 w-px bg-border", className)}
      {...props}
    />
  );
}
