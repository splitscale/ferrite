"use client";

import { ContextMenu as BaseContextMenu } from "@base-ui-components/react/context-menu";
import { Menu as BaseMenu } from "@base-ui-components/react/menu";
import { Check, ChevronRight, Circle } from "lucide-react";
import type * as React from "react";
import { useIsInMenuGroup } from "@/registry/ferrite/hooks/use-is-in-menu-group";
import { MenuGroupContext } from "@/registry/ferrite/lib/contexts/menu-group";
import { cn } from "@/registry/ferrite/lib/utils";
import type { Intent } from "@/registry/ferrite/lib/props";
import {
  itemStyles,
  menuIndicatorSlotStyles,
  menuItemVariants,
  menuLabelStyles,
  menuPopupStyles,
  menuSeparatorStyles,
  menuShortcutStyles,
  popupMotion,
  popupSurface,
} from "@/registry/ferrite/lib/popup-styles";

const DEFAULT_SIDE_OFFSET = 0;

type MenuPositionProps = Pick<
  React.ComponentProps<typeof BaseMenu.Positioner>,
  "side" | "align" | "sideOffset" | "alignOffset"
>;

function ContextMenu(props: React.ComponentProps<typeof BaseContextMenu.Root>) {
  return <BaseContextMenu.Root data-slot="context-menu" {...props} />;
}

function ContextMenuPortal(props: React.ComponentProps<typeof BaseContextMenu.Portal>) {
  return <BaseContextMenu.Portal data-slot="context-menu-portal" {...props} />;
}

function ContextMenuTrigger(props: React.ComponentProps<typeof BaseContextMenu.Trigger>) {
  return <BaseContextMenu.Trigger data-slot="context-menu-trigger" {...props} />;
}

function ContextMenuContent({
  className,
  side,
  align,
  sideOffset = DEFAULT_SIDE_OFFSET,
  alignOffset,
  ...props
}: React.ComponentProps<typeof BaseMenu.Popup> & MenuPositionProps) {
  return (
    <ContextMenuPortal>
      <BaseMenu.Positioner
        data-slot="context-menu-positioner"
        className="z-[var(--frte-z-dropdown)]"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <BaseMenu.Popup
          data-slot="context-menu-content"
          className={cn(popupSurface, popupMotion, menuPopupStyles, className)}
          {...props}
        />
      </BaseMenu.Positioner>
    </ContextMenuPortal>
  );
}

function ContextMenuGroup(props: React.ComponentProps<typeof BaseMenu.Group>) {
  return (
    <MenuGroupContext.Provider value>
      <BaseMenu.Group data-slot="context-menu-group" {...props} />
    </MenuGroupContext.Provider>
  );
}

function ContextMenuLabel({ className, ...props }: React.ComponentProps<"div">) {
  const Label = useIsInMenuGroup() ? BaseMenu.GroupLabel : "div";
  return (
    <Label
      data-slot="context-menu-label"
      className={cn(menuLabelStyles, className)}
      {...props}
    />
  );
}

function ContextMenuItem({
  className,
  intent,
  inset,
  ...props
}: React.ComponentProps<typeof BaseMenu.Item> & { intent?: Intent; inset?: boolean }) {
  return (
    <BaseMenu.Item
      data-slot="context-menu-item"
      className={cn(menuItemVariants({ intent, inset }), className)}
      {...props}
    />
  );
}

function ContextMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof BaseMenu.CheckboxItem>) {
  return (
    <BaseMenu.CheckboxItem
      data-slot="context-menu-checkbox-item"
      className={cn(menuItemVariants(), "pl-7", className)}
      {...props}
    >
      <span className={menuIndicatorSlotStyles}>
        <BaseMenu.CheckboxItemIndicator>
          <Check size={14} />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      {children}
    </BaseMenu.CheckboxItem>
  );
}

function ContextMenuRadioGroup(props: React.ComponentProps<typeof BaseMenu.RadioGroup>) {
  return <BaseMenu.RadioGroup data-slot="context-menu-radio-group" {...props} />;
}

function ContextMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof BaseMenu.RadioItem>) {
  return (
    <BaseMenu.RadioItem
      data-slot="context-menu-radio-item"
      className={cn(menuItemVariants(), "pl-7", className)}
      {...props}
    >
      <span className={menuIndicatorSlotStyles}>
        <BaseMenu.RadioItemIndicator>
          <Circle size={6} className="fill-current" />
        </BaseMenu.RadioItemIndicator>
      </span>
      {children}
    </BaseMenu.RadioItem>
  );
}

function ContextMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof BaseMenu.Separator>) {
  return (
    <BaseMenu.Separator
      data-slot="context-menu-separator"
      className={cn(menuSeparatorStyles, className)}
      {...props}
    />
  );
}

function ContextMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(menuShortcutStyles, className)}
      {...props}
    />
  );
}

function ContextMenuSub(props: React.ComponentProps<typeof BaseMenu.SubmenuRoot>) {
  return <BaseMenu.SubmenuRoot data-slot="context-menu-sub" {...props} />;
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof BaseMenu.SubmenuTrigger> & { inset?: boolean }) {
  return (
    <BaseMenu.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      className={cn(menuItemVariants({ inset }), className)}
      {...props}
    >
      {children}
      <ChevronRight size={14} className="ml-auto text-fg-muted" />
    </BaseMenu.SubmenuTrigger>
  );
}

function ContextMenuSubContent({
  className,
  side,
  align,
  sideOffset = 0,
  alignOffset,
  ...props
}: React.ComponentProps<typeof BaseMenu.Popup> & MenuPositionProps) {
  return (
    <ContextMenuPortal>
      <BaseMenu.Positioner
        data-slot="context-menu-sub-positioner"
        className="z-[var(--frte-z-dropdown)]"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <BaseMenu.Popup
          data-slot="context-menu-sub-content"
          className={cn(popupSurface, popupMotion, menuPopupStyles, className)}
          {...props}
        />
      </BaseMenu.Positioner>
    </ContextMenuPortal>
  );
}

export {
  ContextMenu,
  ContextMenuPortal,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
};
