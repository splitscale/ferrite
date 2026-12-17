"use client";

import type { Popup, PopupOptions } from "maplibre-gl";
import { useEffect, useState } from "react";
import { useMapLibrary } from "@/hooks/use-map";
import { POPUP_OFFSET_PX } from "@/lib/constants/map";

const NO_MAX_WIDTH = "none";

export function useMapPopup({ offset = POPUP_OFFSET_PX, maxWidth = NO_MAX_WIDTH, ...options }: PopupOptions): {
  popup: Popup;
  container: HTMLDivElement;
} {
  const library = useMapLibrary();
  const [state] = useState(() => {
    const container = document.createElement("div");
    const popup = new library.Popup({ ...options, offset, maxWidth, closeButton: false }).setDOMContent(container);
    return { popup, container };
  });
  const { popup } = state;

  useEffect(() => {
    popup.setOffset(offset);
    popup.setMaxWidth(maxWidth);
  }, [popup, offset, maxWidth]);

  return state;
}
