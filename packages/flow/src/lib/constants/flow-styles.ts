export const HIDDEN_HANDLE_CLASS = "!pointer-events-none opacity-0";

export const COLLAPSED_HANDLE_CLASS = `${HIDDEN_HANDLE_CLASS} !inset-0 !min-h-0 !min-w-0 !border-0`;

export const MOVING_STROKE_CLASS =
  "fill-none [stroke:var(--xy-edge-stroke)] [stroke-width:calc(var(--xy-edge-stroke-width,1)*1.5)] [.selected_&]:[stroke:var(--xy-edge-stroke-selected)] motion-reduce:hidden";

export const HANDLE_ICON_CLASS = "pointer-events-none absolute inset-0 m-auto size-2 group-hover/handle:text-on-intent";

export const CANVAS_THEME_CLASS =
  "bg-surface [--xy-background-color:var(--frte-surface)] [--xy-background-pattern-color:var(--frte-border-strong)] [--xy-edge-stroke:var(--frte-text-muted)] [--xy-edge-stroke-selected:var(--frte-intent-primary)] [--xy-connectionline-stroke:var(--frte-intent-primary)] [--xy-attribution-background-color:transparent] [--xy-selection-background-color:var(--frte-intent-primary-subtle)] [--xy-selection-border:1px_solid_var(--frte-intent-primary)]";

export const EDGE_GRAB_CLASS =
  "[&_[class*=edgeupdater]]:!cursor-grab [&_[class*=edgeupdater]]:[stroke-width:1] [&_[aria-roledescription=edge]:hover_[class*=edgeupdater]]:[stroke:var(--xy-edge-stroke)] [&_[aria-roledescription=edge].selected_[class*=edgeupdater]]:[stroke:var(--xy-edge-stroke-selected)] [&_[class*=edgeupdater]:hover]:![stroke:var(--xy-edge-stroke-selected)] [&_[class*=edgeupdater]:hover]:[fill:var(--frte-intent-primary-subtle)]";

export const LOOSE_END_CLASS =
  "[&_[aria-roledescription=edge]:not(.selected):has([data-loose~=source])_[class*=edgeupdater-source]]:[stroke:var(--xy-edge-stroke)] [&_[aria-roledescription=edge]:not(.selected):has([data-loose~=target])_[class*=edgeupdater-target]]:[stroke:var(--xy-edge-stroke)]";

export const MINIMAP_THEME_CLASS =
  "[--xy-minimap-background-color:var(--frte-surface-raised)] [--xy-minimap-mask-background-color:color-mix(in_oklab,var(--frte-surface)_70%,transparent)] [--xy-minimap-mask-stroke-color:var(--frte-intent-primary)] [--xy-minimap-mask-stroke-width:1] [--xy-minimap-node-background-color:var(--frte-border-strong)] [--xy-minimap-node-stroke-color:transparent]";
