"use client";

import { useContext } from "react";
import { HotkeysContext } from "@/lib/contexts/hotkeys";

export function useHotkeysContext() {
  return useContext(HotkeysContext);
}
