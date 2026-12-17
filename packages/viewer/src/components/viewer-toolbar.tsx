"use client";

import { Maximize, Minus, Plus, RotateCw, Scan } from "lucide-react";
import type { ComponentProps } from "react";
import { Button, ButtonGroup, Separator, cn } from "@splitscale/ferrite";
import { formatZoom } from "@/lib/helpers/zoom";

export function ViewerToolbar({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="toolbar"
      data-slot="viewer-toolbar"
      className={cn("flex h-9 shrink-0 items-center gap-1 border-b border-border bg-surface-raised px-1", className)}
      {...props}
    />
  );
}

export function ViewerToolbarSeparator(props: ComponentProps<typeof Separator>) {
  return <Separator orientation="vertical" data-slot="viewer-toolbar-separator" className="mx-1 my-2" {...props} />;
}

export type ViewerZoomControlsProps = {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  onActualSize?: () => void;
};

export function ViewerZoomControls({ scale, onZoomIn, onZoomOut, onFit, onActualSize }: ViewerZoomControlsProps) {
  return (
    <div data-slot="viewer-zoom-controls" className="flex items-center gap-1">
      <ButtonGroup>
        <Button size="icon-sm" aria-label="Zoom out" onClick={onZoomOut}>
          <Minus />
        </Button>
        <Button size="sm" aria-label="Actual size" className="min-w-14 tabular-nums" onClick={onActualSize} disabled={!onActualSize}>
          {formatZoom(scale)}
        </Button>
        <Button size="icon-sm" aria-label="Zoom in" onClick={onZoomIn}>
          <Plus />
        </Button>
      </ButtonGroup>
      <Button size="icon-sm" variant="ghost" aria-label="Fit to view" onClick={onFit}>
        <Scan />
      </Button>
    </div>
  );
}

export function ViewerRotateButton(props: Omit<ComponentProps<typeof Button>, "children">) {
  return (
    <Button size="icon-sm" variant="ghost" aria-label="Rotate right" {...props}>
      <RotateCw />
    </Button>
  );
}

export function ViewerFullscreenButton({ target, ...props }: Omit<ComponentProps<typeof Button>, "children" | "onClick"> & { target: () => HTMLElement | null }) {
  const toggle = () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    return target()?.requestFullscreen();
  };
  return (
    <Button size="icon-sm" variant="ghost" aria-label="Toggle fullscreen" onClick={toggle} {...props}>
      <Maximize />
    </Button>
  );
}
