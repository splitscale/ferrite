"use client";

import { useCallback, useState } from "react";
import type { ActivityEntry } from "@/lib/types/workspace";

export function useActivityLog({ prefix, firstNumber }: { prefix: string; firstNumber: number }) {
  const [entries, setEntries] = useState<ActivityEntry[]>([]);

  const record = useCallback(
    (entry: Omit<ActivityEntry, "reference">) =>
      setEntries((current) => [{ ...entry, reference: `${prefix}-${firstNumber + current.length}` }, ...current]),
    [prefix, firstNumber],
  );

  return { entries, record };
}
