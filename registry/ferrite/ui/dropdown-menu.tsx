"use client";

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

const DEFAULT_SIDE_OFFSET = 4;

type MenuPositionProps = Pick<
  React.ComponentProps<typeof BaseMenu.Positioner>,
  "side" | "align" | "sideOffset" | "alignOffset"
>;

function DropdownMenu(props: React.ComponentProps<typeof BaseMenu.Root>) {
  return <BaseMenu.Root data-slot="dropdown-menu" {...props} />;
}

function DropdownMenuPortal(props: React.ComponentProps<typeof BaseMenu.Portal>) {
  return <BaseMenu.Portal data-slot="dropdown-menu-portal" {...props} />;
}

function DropdownMenuTrigger(props: React.ComponentProps<typeof BaseMenu.Trigger>) {
  return <BaseMenu.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

function DropdownMenuContent({
  className,
  side,
  align,
  sideOffset = DEFAULT_SIDE_OFFSET,
  alignOffset,
  ...props
}: React.ComponentProps<typeof BaseMenu.Popup> & MenuPositionProps) {
  return (
    <DropdownMenuPortal>
      <BaseMenu.Positioner
        data-slot="dropdown-menu-positioner"
        className="z-[var(--frte-z-dropdown)]"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <BaseMenu.Popup
          data-slot="dropdown-menu-content"
          className={cn(popupSurface, popupMotion, menuPopupStyles, className)}
          {...props}
        />
      </BaseMenu.Positioner>
    </DropdownMenuPortal>
  );
}

function DropdownMenuGroup(props: React.ComponentProps<typeof BaseMenu.Group>) {
  return (
    <MenuGroupContext.Provider value>
      <BaseMenu.Group data-slot="dropdown-menu-group" {...props} />
    </MenuGroupContext.Provider>
  );
}

function DropdownMenuLabel({ className, ...props }: React.ComponentProps<"div">) {
  const Label = useIsInMenuGroup() ? BaseMenu.GroupLabel : "div";
  return (
    <Label
      data-slot="dropdown-menu-label"
      className={cn(menuLabelStyles, className)}
      {...props}
    />
  );
}

function DropdownMenuItem({
  className,
  intent,
  inset,
  ...props
}: React.ComponentProps<typeof BaseMenu.Item> & { intent?: Intent; inset?: boolean }) {
  return (
    <BaseMenu.Item
      data-slot="dropdown-menu-item"
      className={cn(menuItemVariants({ intent, inset }), className)}
      {...props}
    />
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof BaseMenu.CheckboxItem>) {
  return (
    <BaseMenu.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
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

function DropdownMenuRadioGroup(props: React.ComponentProps<typeof BaseMenu.RadioGroup>) {
  return <BaseMenu.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof BaseMenu.RadioItem>) {
  return (
    <BaseMenu.RadioItem
      data-slot="dropdown-menu-radio-item"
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

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof BaseMenu.Separator>) {
  return (
    <BaseMenu.Separator
      data-slot="dropdown-menu-separator"
      className={cn(menuSeparatorStyles, className)}
      {...props}
    />
  );
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(menuShortcutStyles, className)}
      {...props}
    />
  );
}

function DropdownMenuSub(props: React.ComponentProps<typeof BaseMenu.SubmenuRoot>) {
  return <BaseMenu.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof BaseMenu.SubmenuTrigger> & { inset?: boolean }) {
  return (
    <BaseMenu.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(menuItemVariants({ inset }), className)}
      {...props}
    >
      {children}
      <ChevronRight size={14} className="ml-auto text-fg-muted" />
    </BaseMenu.SubmenuTrigger>
  );
}

function DropdownMenuSubContent({
  className,
  side,
  align,
  sideOffset = 0,
  alignOffset,
  ...props
}: React.ComponentProps<typeof BaseMenu.Popup> & MenuPositionProps) {
  return (
    <DropdownMenuPortal>
      <BaseMenu.Positioner
        data-slot="dropdown-menu-sub-positioner"
        className="z-[var(--frte-z-dropdown)]"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <BaseMenu.Popup
          data-slot="dropdown-menu-sub-content"
          className={cn(popupSurface, popupMotion, menuPopupStyles, className)}
          {...props}
        />
      </BaseMenu.Positioner>
    </DropdownMenuPortal>
  );
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
