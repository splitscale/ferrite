export const MAP_THEME_CLASS =
  "!font-sans [&_.maplibregl-popup-content]:!rounded-none [&_.maplibregl-popup-content]:!bg-transparent [&_.maplibregl-popup-content]:!p-0 [&_.maplibregl-popup-content]:!shadow-none [&_.maplibregl-popup-tip]:!hidden [&_.maplibregl-ctrl-attrib]:!rounded-sm [&_.maplibregl-ctrl-attrib]:!bg-surface-raised [&_.maplibregl-ctrl-attrib]:!text-2xs [&_.maplibregl-ctrl-attrib]:!text-fg-muted [&_.maplibregl-ctrl-attrib_a]:!text-fg-muted dark:[&_.maplibregl-ctrl-attrib-button]:!invert";

export const INTENT_BACKGROUND = {
  none: "bg-fg-muted",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
} as const;

export const FLOATING_CLASS = "rounded-sm border border-border-strong bg-surface-raised text-fg shadow-md";

export const POPUP_CLASS = "relative max-w-64 rounded-sm border border-border-strong bg-surface-overlay p-3 text-body-sm text-fg shadow-md";

export const TOOLTIP_CLASS =
  "pointer-events-none rounded-sm border border-border-strong bg-surface-overlay px-2 py-1 text-body-sm text-balance text-fg shadow-md";
