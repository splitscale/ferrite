import type { ReactNode } from "react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  cn,
} from "@splitscale/ferrite";

export type FilterOption<Value extends string> = { value: Value; label: string; count: number; icon: ReactNode };

export type FilterGroupProps<Value extends string> = {
  label: string;
  options: readonly FilterOption<Value>[];
  hidden: ReadonlySet<string>;
  onToggle: (value: Value) => void;
};

export function FilterGroup<Value extends string>({ label, options, hidden, onToggle }: FilterGroupProps<Value>) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {options.map(({ value, label: optionLabel, count, icon }) => (
            <SidebarMenuItem key={value} className={cn(hidden.has(value) && "opacity-50")}>
              <SidebarMenuButton aria-pressed={!hidden.has(value)} onClick={() => onToggle(value)}>
                {icon}
                <span>{optionLabel}</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>{count}</SidebarMenuBadge>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
