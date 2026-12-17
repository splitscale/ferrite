import { Waypoints } from "lucide-react";
import { Button } from "@splitscale/ferrite";

export type SearchAroundLink<Id extends string> = { id: Id; label: string; count: number };

export type SearchAroundProps<Id extends string> = {
  links: readonly SearchAroundLink<Id>[];
  active: ReadonlySet<Id>;
  onToggle: (id: Id) => void;
};

export function SearchAround<Id extends string>({ links, active, onToggle }: SearchAroundProps<Id>) {
  return (
    <div data-slot="search-around" className="flex flex-col gap-1">
      <p className="flex items-center gap-1.5 text-body-sm text-fg-muted">
        <Waypoints className="size-3.5" />
        Search Around
      </p>
      <div className="flex flex-wrap gap-1">
        {links.map(({ id, label, count }) => (
          <Button
            key={id}
            size="sm"
            aria-pressed={active.has(id)}
            disabled={count === 0}
            onClick={() => onToggle(id)}
            className="aria-pressed:border-primary aria-pressed:bg-surface-selected"
          >
            {label}
            <span className="text-fg-muted tabular-nums">{count}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
