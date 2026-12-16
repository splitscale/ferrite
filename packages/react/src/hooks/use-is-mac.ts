"use client";

import { useSyncExternalStore } from "react";
import { isMacPlatform } from "@/lib/helpers/hotkeys";

const subscribe = () => () => undefined;
const getServerSnapshot = () => false;

export function useIsMac(): boolean {
  return useSyncExternalStore(subscribe, isMacPlatform, getServerSnapshot);
}
