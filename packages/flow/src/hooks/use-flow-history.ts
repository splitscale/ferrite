"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { HISTORY_LIMIT } from "@/lib/constants/flow";
import { getHistoryAction } from "@/lib/helpers/flow-history";
import type { FlowSnapshot } from "@/lib/types/flow";

type SnapshotStack = RefObject<FlowSnapshot[]>;

export function useFlowHistory({
  read,
  restore,
}: {
  read: () => FlowSnapshot;
  restore: (snapshot: FlowSnapshot) => void;
}) {
  const past = useRef<FlowSnapshot[]>([]);
  const future = useRef<FlowSnapshot[]>([]);
  const active = useRef(false);

  const record = useCallback(() => {
    past.current = [...past.current, read()].slice(-HISTORY_LIMIT);
    future.current = [];
  }, [read]);

  const travel = useCallback(
    ({ from, to }: { from: SnapshotStack; to: SnapshotStack }) => {
      const snapshot = from.current.at(-1);
      if (!snapshot) return;
      from.current = from.current.slice(0, -1);
      to.current = [...to.current, read()];
      restore(snapshot);
    },
    [read, restore],
  );

  const undo = useCallback(() => travel({ from: past, to: future }), [travel]);
  const redo = useCallback(() => travel({ from: future, to: past }), [travel]);

  useEffect(() => {
    const deactivate = () => {
      active.current = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!active.current) return;
      const action = getHistoryAction(event);
      if (!action) return;
      event.preventDefault();
      if (action === "redo") redo();
      else undo();
    };
    window.addEventListener("pointerdown", deactivate, true);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", deactivate, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [undo, redo]);

  const onPointerDownCapture = useCallback(() => {
    active.current = true;
  }, []);

  return { record, undo, redo, onPointerDownCapture };
}
