export const HIDDEN_HANDLE_CLASS = "!pointer-events-none opacity-0";

export const COLLAPSED_HANDLE_CLASS = `${HIDDEN_HANDLE_CLASS} !inset-0 !min-h-0 !min-w-0 !border-0`;

export const MOVING_STROKE_CLASS =
  "fill-none [stroke:var(--xy-edge-stroke)] [stroke-width:calc(var(--xy-edge-stroke-width,1)*1.5)] [.selected_&]:[stroke:var(--xy-edge-stroke-selected)] motion-reduce:hidden";

export const HANDLE_ICON_CLASS = "pointer-events-none absolute inset-0 m-auto size-2 group-hover/handle:text-on-intent";

export const CANVAS_THEME_CLASS =
  "bg-surface [--xy-background-color:var(--frte-surface)] [--xy-background-pattern-color:var(--frte-border-strong)] [--xy-edge-stroke:var(--frte-text-muted)] [--xy-edge-stroke-selected:var(--frte-intent-primary)] [--xy-connectionline-stroke:var(--frte-intent-primary)] [--xy-attribution-background-color:transparent] [--xy-selection-background-color:var(--frte-intent-primary-subtle)] [--xy-selection-border:1px_solid_var(--frte-intent-primary)]";

export const EDGE_FILL_CLASS = "[fill:var(--xy-edge-stroke)] [.selected_&]:[fill:var(--xy-edge-stroke-selected)]";

export const CURSOR_CLASS = "[&_.draggable[class*=pane]:not(.dragging)]:before:!cursor-default";

export const EDGE_UPDATER_CLASS = "[&_[class*=edgeupdater]]:!pointer-events-none";

export const GRIP_CLASS = "[[aria-roledescription=edge]:not(:has([class*=edgeupdater]))_&]:hidden";

export const MINIMAP_THEME_CLASS =
  "[--xy-minimap-background-color:var(--frte-surface-raised)] [--xy-minimap-mask-background-color:color-mix(in_oklab,var(--frte-surface)_70%,transparent)] [--xy-minimap-mask-stroke-color:var(--frte-intent-primary)] [--xy-minimap-mask-stroke-width:1] [--xy-minimap-node-background-color:var(--frte-border-strong)] [--xy-minimap-node-stroke-color:transparent]";
