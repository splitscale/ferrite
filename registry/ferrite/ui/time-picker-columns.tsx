"use client";

import { useId, useLayoutEffect, useRef, type KeyboardEvent, type Ref } from "react";
import { AM_LABEL, OPTION_STEPS, PM_LABEL, UNIT_LABELS } from "@/registry/ferrite/lib/constants/time-picker";
import { focusSibling } from "@/registry/ferrite/lib/helpers/focus";
import {
  buildTimeOptions,
  getDisplayAmount,
  isAfternoon,
  toggleMeridiem,
  writeDisplayAmount,
} from "@/registry/ferrite/lib/helpers/time";
import type { TimeOption, TimeUnit } from "@/registry/ferrite/lib/types/time";
import { cn } from "@/registry/ferrite/lib/utils";

const COLUMN_SELECTOR = '[role="listbox"]';
const MERIDIEM_OPTIONS: readonly TimeOption[] = [
  { value: 0, label: AM_LABEL },
  { value: 1, label: PM_LABEL },
];

interface TimeColumnProps {
  label: string;
  options: readonly TimeOption[];
  selected: number | undefined;
  onSelect: (value: number) => void;
  onConfirm: () => void;
  listRef?: Ref<HTMLDivElement>;
}

function TimeColumn({ label, options, selected, onSelect, onConfirm, listRef }: TimeColumnProps) {
  const id = useId();
  const selectedRef = useRef<HTMLDivElement | null>(null);
  const selectedIndex = options.findIndex((option) => option.value === selected);

  useLayoutEffect(() => {
    const option = selectedRef.current;
    const list = option?.parentElement;
    if (!option || !list) return;
    list.scrollTop = option.offsetTop - (list.clientHeight - option.offsetHeight) / 2;
  }, [selected]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = options.length - 1;
    const targets: Record<string, number> = {
      ArrowUp: selectedIndex <= 0 ? last : selectedIndex - 1,
      ArrowDown: selectedIndex === last ? 0 : selectedIndex + 1,
      Home: 0,
      End: last,
    };
    const target = options[targets[event.key] ?? -1];
    if (target) onSelect(target.value);
    if (event.key === "ArrowLeft") focusSibling({ element: event.currentTarget, selector: COLUMN_SELECTOR, offset: -1 });
    if (event.key === "ArrowRight") focusSibling({ element: event.currentTarget, selector: COLUMN_SELECTOR, offset: 1 });
    if (event.key === "Enter" || event.key === " ") onConfirm();
    if (target || ["ArrowLeft", "ArrowRight", "Enter", " "].includes(event.key)) event.preventDefault();
  };

  return (
    <div className="flex flex-col">
      <span aria-hidden="true" className="px-2 pb-1 text-center text-2xs text-fg-muted">
        {label}
      </span>
      <div
        ref={listRef}
        role="listbox"
        tabIndex={0}
        aria-label={label}
        aria-activedescendant={selectedIndex >= 0 ? `${id}-${selectedIndex}` : undefined}
        data-slot="time-picker-column"
        onKeyDown={handleKeyDown}
        className="relative h-48 w-14 overflow-y-auto rounded-sm outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-focus"
      >
        {options.map((option, index) => (
          <div
            key={option.value}
            ref={option.value === selected ? selectedRef : undefined}
            id={`${id}-${index}`}
            role="option"
            aria-selected={option.value === selected}
            onClick={() => onSelect(option.value)}
            className={cn(
              "flex h-7 cursor-pointer select-none items-center justify-center rounded-xs font-mono text-body tabular-nums text-fg hover:bg-surface-hover",
              option.value === selected && "bg-primary text-on-intent hover:bg-primary-hover",
            )}
          >
            {option.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface TimePickerColumnsProps {
  date: Date;
  isEmpty: boolean;
  units: readonly TimeUnit[];
  useAmPm: boolean;
  minuteStep: number;
  onChange: (next: Date) => void;
  onConfirm: () => void;
  firstColumnRef: Ref<HTMLDivElement>;
}

export function TimePickerColumns({
  date,
  isEmpty,
  units,
  useAmPm,
  minuteStep,
  onChange,
  onConfirm,
  firstColumnRef,
}: TimePickerColumnsProps) {
  return (
    <div role="group" aria-label="Choose a time" className="flex gap-1">
      {units.map((unit, index) => (
        <TimeColumn
          key={unit}
          listRef={index === 0 ? firstColumnRef : undefined}
          label={UNIT_LABELS[unit]}
          options={buildTimeOptions({ date, unit, useAmPm, step: unit === "minutes" ? minuteStep : OPTION_STEPS[unit] })}
          selected={isEmpty ? undefined : getDisplayAmount({ date, unit, useAmPm })}
          onSelect={(amount) => onChange(writeDisplayAmount({ date, unit, useAmPm, amount }))}
          onConfirm={onConfirm}
        />
      ))}
      {useAmPm ? (
        <TimeColumn
          label="AM/PM"
          options={MERIDIEM_OPTIONS}
          selected={isEmpty ? undefined : Number(isAfternoon(date))}
          onSelect={(value) => value !== Number(isAfternoon(date)) && onChange(toggleMeridiem(date))}
          onConfirm={onConfirm}
        />
      ) : null}
    </div>
  );
}
