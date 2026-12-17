"use client";

import { useSyncExternalStore } from "react";
import { getActiveTheme } from "@/lib/helpers/map-theme";
import type { MapTheme } from "@/lib/types/map";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  systemTheme.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    systemTheme.removeEventListener("change", onChange);
  };
}

export function useMapTheme(theme?: MapTheme): MapTheme {
  const activeTheme = useSyncExternalStore<MapTheme>(subscribe, getActiveTheme, () => "light");
  return theme ?? activeTheme;
}
