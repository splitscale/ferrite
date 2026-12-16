"use client";

import { useEffect, useRef, useState } from "react";
import { resolveOrigin } from "@/lib/helpers/panel-stack";
import type { Panel } from "@/lib/types/panel-stack";

export function usePanelStack({
  stack,
  initialPanel,
}: {
  stack?: ReadonlyArray<Panel>;
  initialPanel?: Panel;
}) {
  const [internalStack, setInternalStack] = useState<ReadonlyArray<Panel>>(
    initialPanel ? [initialPanel] : [],
  );
  const panels = stack ?? internalStack;
  const previousLength = useRef(panels.length);
  const origin = resolveOrigin({ previous: previousLength.current, current: panels.length });

  useEffect(() => {
    previousLength.current = panels.length;
  }, [panels.length]);

  return { panels, origin, setInternalStack, isControlled: stack !== undefined };
}
