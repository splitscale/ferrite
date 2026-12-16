"use client";

import { useRender } from "@base-ui-components/react/use-render";
import { ChevronRight, Ellipsis } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export function Breadcrumb(props: ComponentProps<"nav">) {
  return <nav data-slot="breadcrumb" aria-label="Breadcrumb" {...props} />;
}

export function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn("flex flex-wrap items-center gap-1 text-body text-fg-muted", className)}
      {...props}
    />
  );
}

export function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex items-center gap-1", className)} {...props} />;
}

export function BreadcrumbLink({ className, render, ...props }: useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    render,
    props: {
      "data-slot": "breadcrumb-link",
      className: cn(
        "inline-flex items-center gap-1 rounded-xs text-fg-muted outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus [&_svg:not([class*='size-'])]:size-3.5",
        className,
      ),
      ...props,
    },
  });
}

export function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn("inline-flex items-center gap-1 font-medium text-fg", className)}
      {...props}
    />
  );
}

export function BreadcrumbSeparator({ children, className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("inline-flex [&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  );
}

export function BreadcrumbEllipsis({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="breadcrumb-ellipsis"
      aria-label="Show more"
      className={cn(
        "inline-flex size-5 cursor-pointer items-center justify-center rounded-xs text-fg-muted outline-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-focus",
        className,
      )}
      {...props}
    >
      <Ellipsis className="size-3.5" aria-hidden="true" />
    </button>
  );
}
