"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { DayPicker, type ChevronProps, type DayPickerProps } from "react-day-picker";
import { cn } from "@/registry/ferrite/lib/utils";
import { buttonVariants } from "@/registry/ferrite/ui/button";

const NAV_BUTTON_STYLES = cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "absolute top-0 z-10");

const DAY_BUTTON_STYLES =
  "inline-flex size-[var(--frte-control-height-md)] cursor-pointer items-center justify-center rounded-sm text-body text-fg outline-none hover:bg-surface-hover active:bg-surface-active focus-visible:outline-2 focus-visible:outline-focus";

function CalendarChevron({ orientation, className }: ChevronProps) {
  const iconClassName = cn("size-3.5", className);
  if (orientation === "left") return <ChevronLeft className={iconClassName} />;
  if (orientation === "right") return <ChevronRight className={iconClassName} />;
  if (orientation === "up") return <ChevronUp className={iconClassName} />;
  return <ChevronDown className={iconClassName} />;
}

export type CalendarProps = DayPickerProps;

function Calendar({ className, classNames, showOutsideDays = true, components, ...props }: CalendarProps) {
  return (
    <DayPicker
      data-slot="calendar"
      showOutsideDays={showOutsideDays}
      className={cn("p-1 text-body text-fg", className)}
      classNames={{
        root: "relative w-fit",
        months: "relative flex flex-col gap-4 sm:flex-row",
        month: "flex flex-col gap-2",
        nav: "pointer-events-none absolute inset-x-0 top-0 flex w-full items-center justify-between",
        button_previous: cn(NAV_BUTTON_STYLES, "pointer-events-auto left-0"),
        button_next: cn(NAV_BUTTON_STYLES, "pointer-events-auto right-0"),
        month_caption: "flex h-[var(--frte-control-height-sm)] items-center justify-center",
        caption_label: "text-body font-medium",
        dropdowns: "flex items-center gap-1 text-body font-medium",
        dropdown_root:
          "relative inline-flex items-center rounded-sm border border-border-strong bg-surface-raised px-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
        dropdown: "absolute inset-0 cursor-pointer opacity-0",
        month_grid: "border-collapse",
        weekdays: "flex",
        weekday: "w-[var(--frte-control-height-md)] text-center text-2xs font-medium text-fg-muted",
        week: "mt-1 flex w-full",
        day: "relative size-[var(--frte-control-height-md)] p-0 text-center",
        day_button: DAY_BUTTON_STYLES,
        selected:
          "[&>button]:bg-primary [&>button]:text-on-intent [&>button:hover]:bg-primary-hover [&>button:active]:bg-primary-active",
        range_start: "rounded-l-sm bg-primary-subtle",
        range_end: "rounded-r-sm bg-primary-subtle",
        range_middle:
          "bg-primary-subtle [&>button]:bg-transparent [&>button]:text-fg [&>button:hover]:bg-primary-subtle-active",
        today: "[&>button]:outline [&>button]:outline-1 [&>button]:-outline-offset-1 [&>button]:outline-border-strong",
        outside: "[&>button]:text-fg-muted",
        disabled: "[&>button]:pointer-events-none [&>button]:text-fg-disabled",
        hidden: "invisible",
        ...classNames,
      }}
      components={{ Chevron: CalendarChevron, ...components }}
      {...props}
    />
  );
}

export { Calendar };
