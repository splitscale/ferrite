"use client";

import { useCallback, useState } from "react";

export function useToggleSet<Value extends string>(initial: readonly Value[]) {
  const [values, setValues] = useState<ReadonlySet<Value>>(() => new Set(initial));

  const toggle = useCallback(
    (value: Value) =>
      setValues((current) => {
        const next = new Set(current);
        if (!next.delete(value)) next.add(value);
        return next;
      }),
    [],
  );

  return { values, toggle, replace: setValues };
}
