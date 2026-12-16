import { cva } from "class-variance-authority";

export const popupSurface =
  "rounded-lg border border-border bg-surface-overlay text-fg shadow-md outline-none";

export const popupMotion =
  "origin-[var(--transform-origin)] transition-[opacity,transform] duration-[var(--frte-duration-overlay)] ease-[var(--frte-ease)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0";

export const overlayBackdropStyles =
  "fixed inset-0 z-[var(--frte-z-overlay)] bg-black/40 transition-opacity duration-[var(--frte-duration-overlay)] ease-[var(--frte-ease)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0";

export const menuPopupStyles =
  "max-h-[var(--available-height)] min-w-40 overflow-y-auto p-1";

export const menuLabelStyles = "px-2 py-1 text-2xs font-medium text-fg-muted";

export const menuSeparatorStyles = "-mx-1 my-1 h-px bg-border";

export const menuShortcutStyles = "ml-auto pl-4 text-body-sm text-fg-muted";

export const menuIndicatorSlotStyles =
  "pointer-events-none absolute left-2 inline-flex size-4 items-center justify-center";

export const itemStyles =
  "relative flex min-h-[var(--frte-control-height-md)] w-full cursor-default select-none items-center gap-2 rounded-sm px-2 text-body no-underline outline-none data-[disabled]:pointer-events-none data-[disabled]:text-fg-disabled [&_svg]:shrink-0";

export const menuItemVariants = cva(itemStyles, {
  variants: {
    intent: {
      none: "text-fg hover:bg-surface-hover active:bg-surface-active data-[highlighted]:bg-surface-hover data-[popup-open]:bg-surface-hover",
      primary:
        "text-primary-text hover:bg-primary-subtle active:bg-primary-subtle-active data-[highlighted]:bg-primary-subtle data-[popup-open]:bg-primary-subtle",
      success:
        "text-success-text hover:bg-success-subtle active:bg-success-subtle-active data-[highlighted]:bg-success-subtle data-[popup-open]:bg-success-subtle",
      warning:
        "text-warning-text hover:bg-warning-subtle active:bg-warning-subtle-active data-[highlighted]:bg-warning-subtle data-[popup-open]:bg-warning-subtle",
      danger:
        "text-danger-text hover:bg-danger-subtle active:bg-danger-subtle-active data-[highlighted]:bg-danger-subtle data-[popup-open]:bg-danger-subtle",
    },
    inset: { true: "pl-7", false: "" },
  },
  defaultVariants: { intent: "none", inset: false },
});
