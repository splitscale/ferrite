"use client";

import { useContext } from "react";
import { HotkeysContext } from "@/registry/ferrite/lib/contexts/hotkeys";

export function useHotkeysContext() {
  return useContext(HotkeysContext);
}
