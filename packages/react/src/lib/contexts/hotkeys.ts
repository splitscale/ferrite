"use client";

import { createContext } from "react";
import type { HotkeyConfig } from "@/lib/types/hotkeys";

export interface HotkeysContextValue {
  hotkeys: ReadonlyArray<HotkeyConfig>;
  register: (id: symbol, hotkeys: ReadonlyArray<HotkeyConfig>) => void;
  unregister: (id: symbol) => void;
}

export const HotkeysContext = createContext<HotkeysContextValue | null>(null);
