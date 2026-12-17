"use client";

import { Eye, EyeOff } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Button, cn } from "@splitscale/ferrite";

export function MapLayerList({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-slot="map-layer-list" className={cn("flex flex-col divide-y divide-border", className)} {...props} />;
}

export type MapLayerItemProps = Omit<ComponentProps<"li">, "onToggle"> & {
  label: string;
  icon?: ReactNode;
  count?: ReactNode;
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
};

export function MapLayerItem({ label, icon, count, visible, onVisibleChange, children, className, ...props }: MapLayerItemProps) {
  return (
    <li data-slot="map-layer-item" className={cn("flex flex-col gap-1.5 py-1.5", className)} {...props}>
      <div className={cn("flex items-center gap-2 text-body", !visible && "text-fg-muted")}>
        {icon}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {count === undefined ? null : <span className="text-2xs text-fg-muted tabular-nums">{count}</span>}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-pressed={visible}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          onClick={() => onVisibleChange(!visible)}
        >
          {visible ? <Eye /> : <EyeOff />}
        </Button>
      </div>
      {visible ? children : null}
    </li>
  );
}
