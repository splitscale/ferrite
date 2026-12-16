import type { ReactNode } from "react";

export interface PanelActions {
  openPanel: (panel: Panel) => void;
  closePanel: () => void;
}

export interface Panel {
  title?: ReactNode;
  renderPanel: (actions: PanelActions) => ReactNode;
}

export type SlideOrigin = "right" | "left" | "none";
