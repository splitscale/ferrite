import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";
import type { BreakdownRow } from "@/lib/types/breakdown";

const ROW_CLASS = "relative flex h-[var(--frte-control-height-md)] w-full items-center gap-2 px-2 text-left text-body-sm";

function BreakdownBar({ row: { label, value, image }, highest }: { row: BreakdownRow; highest: number }) {
  return (
    <>
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-primary-subtle transition-[width] duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] motion-reduce:transition-none"
        style={{ width: `${(value / highest) * 100}%` }}
      />
      {image ? <img src={image} alt="" draggable={false} className="relative h-3 w-4" /> : null}
      <span className="relative min-w-0 flex-1 truncate">{label}</span>
      <span className="relative font-medium tabular-nums">{value}</span>
    </>
  );
}

export type BreakdownListProps = Omit<ComponentProps<"ul">, "onSelect"> & {
  rows: readonly BreakdownRow[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
};

export function BreakdownList({ rows, selectedId, onSelect, className, ...props }: BreakdownListProps) {
  const highest = Math.max(1, ...rows.map(({ value }) => value));
  return (
    <ul data-slot="breakdown-list" className={cn("flex flex-col gap-1", className)} {...props}>
      {rows.map((row) => {
        const id = row.id ?? row.label;
        return (
          <li key={id}>
            {onSelect ? (
              <button
                type="button"
                aria-pressed={id === selectedId}
                onClick={() => onSelect(id)}
                className={cn(
                  ROW_CLASS,
                  "cursor-pointer outline-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-pressed:bg-surface-selected aria-pressed:font-medium",
                )}
              >
                <BreakdownBar row={row} highest={highest} />
              </button>
            ) : (
              <div className={ROW_CLASS}>
                <BreakdownBar row={row} highest={highest} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
