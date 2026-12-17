"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Button, cn } from "@splitscale/ferrite";
import type { MapHistogramBucket } from "@/lib/types/map-operations";

export type MapHistogramProps = Omit<ComponentProps<"div">, "onSelect"> & {
  label: string;
  buckets: readonly MapHistogramBucket[];
  total: number;
  selected: ReadonlySet<string>;
  onSelect: (value: string) => void;
  defaultOpen?: boolean;
};

export function MapHistogram({ label, buckets, total, selected, onSelect, defaultOpen = true, className, ...props }: MapHistogramProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const highest = Math.max(1, ...buckets.map(({ count }) => count));
  const Icon = isOpen ? ChevronDown : ChevronRight;
  return (
    <div data-slot="map-histogram" className={cn("border-b border-border last:border-b-0", className)} {...props}>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full cursor-pointer items-center gap-1 px-2 py-1.5 text-left text-body outline-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
      >
        <Icon className="size-3.5 text-fg-muted" />
        <span className="flex-1">{label}</span>
        <span className="text-2xs text-fg-muted tabular-nums">n {total}</span>
      </button>
      {isOpen ? (
        <div className="pb-1">
          <div className="flex justify-between px-2 pl-6 text-2xs text-fg-muted">
            <span>Value</span>
            <span>Count</span>
          </div>
          {buckets.map(({ value, label: bucketLabel, count }) => (
            <button
              key={value}
              type="button"
              aria-pressed={selected.has(value)}
              onClick={() => onSelect(value)}
              className="grid w-full cursor-pointer grid-cols-[1fr_auto_4rem] items-center gap-2 px-2 py-0.5 pl-6 text-left text-body-sm outline-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-pressed:bg-primary aria-pressed:text-on-intent"
            >
              <span className="truncate">{bucketLabel}</span>
              <span className="tabular-nums">{count}</span>
              <span className="h-2 bg-surface-active">
                <span className="block h-full bg-fg-muted" style={{ width: `${(count / highest) * 100}%` }} />
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export type MapHistogramFilterProps = { count: number; onFilterTo: () => void; onFilterOut: () => void; onClear: () => void };

export function MapHistogramFilter({ count, onFilterTo, onFilterOut, onClear }: MapHistogramFilterProps) {
  if (count === 0) return null;
  return (
    <div data-slot="map-histogram-filter" className="flex items-center justify-center gap-1 border-t border-border p-1.5">
      <Button size="sm" variant="ghost" onClick={onClear}>
        {count} {count === 1 ? "object" : "objects"}
      </Button>
      <Button size="sm" intent="primary" onClick={onFilterTo}>
        Filter to
      </Button>
      <Button size="sm" intent="primary" onClick={onFilterOut}>
        Filter out
      </Button>
    </div>
  );
}
