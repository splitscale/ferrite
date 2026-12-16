import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/registry/ferrite/lib/cn";

export type OverflowCollapseFrom = "start" | "end";

export type OverflowListProps<Item> = {
  items: ReadonlyArray<Item>;
  visibleItemRenderer: (item: Item, index: number) => ReactNode;
  overflowRenderer: (items: ReadonlyArray<Item>) => ReactNode;
  collapseFrom?: OverflowCollapseFrom;
  minVisibleItems?: number;
  observeParents?: boolean;
  className?: string;
};

type Measurement = {
  available: number;
  gap: number;
  overflowWidth: number;
  itemWidths: ReadonlyArray<number>;
};

function countFittingItems({ available, gap, overflowWidth, itemWidths }: Measurement) {
  const total = itemWidths.reduce((sum, width, index) => sum + width + (index > 0 ? gap : 0), 0);
  if (total <= available) return itemWidths.length;
  const budget = available - overflowWidth - gap;
  const fitting = itemWidths.reduce(
    (state, width) => {
      const next = state.used + width + (state.count > 0 ? gap : 0);
      return state.done || next > budget ? { ...state, done: true } : { used: next, count: state.count + 1, done: false };
    },
    { used: 0, count: 0, done: false },
  );
  return fitting.count;
}

function listAncestors(element: HTMLElement) {
  const ancestors: HTMLElement[] = [];
  let current = element.parentElement;
  while (current) {
    ancestors.push(current);
    current = current.parentElement;
  }
  return ancestors;
}

export function OverflowList<Item>({
  items,
  visibleItemRenderer,
  overflowRenderer,
  collapseFrom = "end",
  minVisibleItems = 0,
  observeParents = false,
  className,
}: OverflowListProps<Item>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measurerRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(items.length);

  const measure = useCallback(() => {
    const container = containerRef.current;
    const measurer = measurerRef.current;
    if (!container || !measurer) return;
    const itemNodes = Array.from(measurer.querySelectorAll<HTMLElement>("[data-measure=item]"));
    const overflowNode = measurer.querySelector<HTMLElement>("[data-measure=overflow]");
    const fitting = countFittingItems({
      available: container.clientWidth,
      gap: Number.parseFloat(getComputedStyle(measurer).columnGap) || 0,
      overflowWidth: overflowNode?.offsetWidth ?? 0,
      itemWidths: itemNodes.map((node) => node.offsetWidth),
    });
    setVisibleCount(Math.max(fitting, Math.min(minVisibleItems, itemNodes.length)));
  }, [minVisibleItems]);

  useLayoutEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new ResizeObserver(measure);
    const targets = observeParents ? [container, ...listAncestors(container)] : [container];
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [measure, observeParents, items]);

  const { visibleItems, hiddenItems } = useMemo(() => {
    const split = collapseFrom === "end" ? visibleCount : items.length - visibleCount;
    return collapseFrom === "end"
      ? { visibleItems: items.slice(0, split), hiddenItems: items.slice(split) }
      : { visibleItems: items.slice(split), hiddenItems: items.slice(0, split) };
  }, [items, visibleCount, collapseFrom]);

  const firstVisibleIndex = collapseFrom === "end" ? 0 : hiddenItems.length;
  const overflow = hiddenItems.length > 0 ? overflowRenderer(hiddenItems) : null;

  return (
    <div
      data-slot="overflow-list"
      ref={containerRef}
      className={cn("relative flex min-w-0 items-center gap-1 overflow-hidden", className)}
    >
      {collapseFrom === "start" ? overflow : null}
      {visibleItems.map((item, offset) => visibleItemRenderer(item, firstVisibleIndex + offset))}
      {collapseFrom === "end" ? overflow : null}
      <div
        ref={measurerRef}
        aria-hidden="true"
        inert
        className="pointer-events-none invisible absolute flex items-center gap-1 whitespace-nowrap"
      >
        {items.map((item, index) => (
          <div key={index} data-measure="item" className="inline-flex">
            {visibleItemRenderer(item, index)}
          </div>
        ))}
        <div data-measure="overflow" className="inline-flex">
          {overflowRenderer(items)}
        </div>
      </div>
    </div>
  );
}
