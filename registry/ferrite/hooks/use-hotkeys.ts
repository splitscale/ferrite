"use client";

import { useCallback, useEffect, useRef } from "react";
import { useHotkeysContext } from "@/registry/ferrite/hooks/use-hotkeys-context";
import { dispatchHotkeys } from "@/registry/ferrite/lib/helpers/hotkeys";
import type { HotkeyConfig, HotkeyEvent } from "@/registry/ferrite/lib/types/hotkeys";

export function useHotkeys(hotkeys: ReadonlyArray<HotkeyConfig>) {
  const context = useHotkeysContext();
  const latest = useRef(hotkeys);
  const idRef = useRef(Symbol("hotkeys"));
  latest.current = hotkeys;

  const signature = hotkeys
    .map((hotkey) => `${hotkey.combo}|${hotkey.label}|${hotkey.group ?? ""}`)
    .join(";");
  const register = context?.register;
  const unregister = context?.unregister;

  useEffect(() => {
    const id = idRef.current;
    register?.(id, latest.current);
    return () => unregister?.(id);
  }, [register, unregister, signature]);

  useEffect(() => {
    const dispatchGlobal = (phase: "down" | "up") => (event: KeyboardEvent) =>
      dispatchHotkeys({
        hotkeys: latest.current.filter((hotkey) => hotkey.global),
        event,
        phase,
      });
    const onDown = dispatchGlobal("down");
    const onUp = dispatchGlobal("up");
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    return () => {
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    };
  }, []);

  const handleKeyDown = useCallback(
    (event: HotkeyEvent) =>
      dispatchHotkeys({
        hotkeys: latest.current.filter((hotkey) => !hotkey.global),
        event,
        phase: "down",
      }),
    [],
  );

  const handleKeyUp = useCallback(
    (event: HotkeyEvent) =>
      dispatchHotkeys({
        hotkeys: latest.current.filter((hotkey) => !hotkey.global),
        event,
        phase: "up",
      }),
    [],
  );

  return { handleKeyDown, handleKeyUp };
}
