"use client";

import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { Button, cn } from "@splitscale/ferrite";
import { FLOATING_CLASS } from "@/lib/constants/map-styles";

export const mapPanelVariants = cva(`${FLOATING_CLASS} absolute z-10 flex max-h-[calc(100%-1rem)] w-72 flex-col overflow-hidden`, {
  variants: {
    side: { left: "top-2 left-2", right: "top-2 right-2" },
  },
  defaultVariants: { side: "left" },
});

export type MapPanelProps = ComponentProps<"section"> &
  VariantProps<typeof mapPanelVariants> & { isOpen?: boolean; onOpenChange?: (isOpen: boolean) => void; label: string };

export function MapPanel({ side, isOpen = true, onOpenChange, label, className, children, ...props }: MapPanelProps) {
  const CloseIcon = side === "right" ? ChevronsRight : ChevronsLeft;
  const OpenIcon = side === "right" ? ChevronsLeft : ChevronsRight;
  if (!isOpen) {
    return (
      <Button
        size="icon"
        aria-label={`Show ${label}`}
        className={cn("absolute top-2 z-10", side === "right" ? "right-2" : "left-2")}
        onClick={() => onOpenChange?.(true)}
      >
        <OpenIcon />
      </Button>
    );
  }
  return (
    <section aria-label={label} data-slot="map-panel" className={cn(mapPanelVariants({ side }), className)} {...props}>
      {children}
      {onOpenChange ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Hide ${label}`}
          className={cn("absolute top-1", side === "right" ? "left-1" : "right-1")}
          onClick={() => onOpenChange(false)}
        >
          <CloseIcon />
        </Button>
      ) : null}
    </section>
  );
}

export function MapPanelBody({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="map-panel-body" className={cn("min-h-0 flex-1 overflow-y-auto", className)} {...props} />;
}

export function MapPanelSection({ title, action, className, children, ...props }: Omit<ComponentProps<"div">, "title"> & { title?: ReactNode; action?: ReactNode }) {
  return (
    <div data-slot="map-panel-section" className={cn("border-b border-border px-2 py-2 last:border-b-0", className)} {...props}>
      {title ? (
        <div className="flex min-h-6 items-center justify-between gap-2 pb-1">
          <h3 className="text-2xs font-medium tracking-wide text-fg-muted uppercase">{title}</h3>
          {action}
        </div>
      ) : null}
      {children}
    </div>
  );
}
