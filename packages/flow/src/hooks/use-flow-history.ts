"use client";

import { useCallback, useEffect, useRef } from "react";
import { HISTORY_LIMIT, REDO_KEY, UNDO_KEY } from "@/lib/constants/flow";
import { isEditableTarget } from "@/lib/helpers/flow-parking";
import type { FlowSnapshot } from "@/lib/types/flow";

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

  const undo = useCallback(() => {
    const previous = past.current.at(-1);
    if (!previous) return;
    past.current = past.current.slice(0, -1);
    future.current = [...future.current, read()];
    restore(previous);
  }, [read, restore]);

  const redo = useCallback(() => {
    const next = future.current.at(-1);
    if (!next) return;
    future.current = future.current.slice(0, -1);
    past.current = [...past.current, read()];
    restore(next);
  }, [read, restore]);

  useEffect(() => {
    const deactivate = () => {
      active.current = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!active.current || !(event.metaKey || event.ctrlKey) || isEditableTarget(event.target)) return;
      const key = event.key.toLowerCase();
      const isRedo = key === REDO_KEY || (key === UNDO_KEY && event.shiftKey);
      if (key !== UNDO_KEY && key !== REDO_KEY) return;
      event.preventDefault();
      if (isRedo) redo();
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
