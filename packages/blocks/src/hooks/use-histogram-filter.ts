"use client";

import { useCallback, useMemo, useState } from "react";

type Filter = { property: string; values: ReadonlySet<string>; mode: "to" | "out" };

export function useHistogramFilter<Item>({ items, read }: { items: readonly Item[]; read: (item: Item, property: string) => string }) {
  const [picked, setPicked] = useState<{ property: string; values: ReadonlySet<string> } | null>(null);
  const [filter, setFilter] = useState<Filter | null>(null);

  const visible = useMemo(() => {
    if (!filter) return items;
    return items.filter((item) => filter.values.has(read(item, filter.property)) === (filter.mode === "to"));
  }, [items, filter, read]);

  const pick = useCallback(
    ({ property, value }: { property: string; value: string }) =>
      setPicked((current) => {
        const values = new Set(current?.property === property ? current.values : []);
        if (!values.delete(value)) values.add(value);
        return values.size === 0 ? null : { property, values };
      }),
    [],
  );

  const apply = useCallback((mode: Filter["mode"]) => {
    setPicked((current) => {
      if (current) setFilter({ ...current, mode });
      return null;
    });
  }, []);

  const picks = useMemo(() => (picked ? items.filter((item) => picked.values.has(read(item, picked.property))) : []), [items, picked, read]);

  return {
    visible,
    picks,
    picked,
    filter,
    pick,
    filterTo: () => apply("to"),
    filterOut: () => apply("out"),
    clearPicks: () => setPicked(null),
    clearFilter: () => setFilter(null),
  };
}
