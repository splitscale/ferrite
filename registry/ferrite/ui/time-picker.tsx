"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import type * as React from "react";
import { applyTypedValue, isAfternoon, padUnit, readUnit, stepUnit, toDisplayHour, toggleMeridiem } from "@/registry/ferrite/lib/helpers/time";
import type { TimePrecision, TimeUnit } from "@/registry/ferrite/lib/types/time";
import { cn } from "@/registry/ferrite/lib/utils";

export type { TimePrecision };

export interface TimePickerProps {
  value?: Date;
  onValueChange?: (value: Date) => void;
  precision?: TimePrecision;
  useAmPm?: boolean;
  disabled?: boolean;
  showArrowButtons?: boolean;
}

const PM_LABEL = "PM";
const AM_LABEL = "AM";
const DEFAULT_PRECISION: TimePrecision = "minute";

const SEGMENT_STYLES =
  "h-full rounded-xs bg-transparent text-center font-mono text-body text-fg outline-none caret-transparent focus:bg-primary focus:text-on-intent disabled:cursor-not-allowed disabled:text-fg-disabled";

const ARROW_STYLES =
  "inline-flex h-3 w-full cursor-pointer items-center justify-center rounded-xs text-fg-muted outline-none hover:bg-surface-hover active:bg-surface-active disabled:cursor-not-allowed disabled:opacity-50";

const UNIT_LABELS: Record<TimeUnit, string> = {
  hours: "Hours",
  minutes: "Minutes",
  seconds: "Seconds",
  milliseconds: "Milliseconds",
};

const PRECISION_UNITS: Record<TimePrecision, readonly TimeUnit[]> = {
  minute: ["hours", "minutes"],
  second: ["hours", "minutes", "seconds"],
  millisecond: ["hours", "minutes", "seconds", "milliseconds"],
};

interface SegmentProps {
  date: Date;
  unit: TimeUnit;
  useAmPm: boolean;
  disabled: boolean;
  showArrowButtons: boolean;
  onChange: (next: Date) => void;
}

function TimeSegment({ date, unit, useAmPm, disabled, showArrowButtons, onChange }: SegmentProps) {
  const raw = readUnit(date, unit);
  const shown = unit === "hours" && useAmPm ? toDisplayHour(raw) : raw;
  const width = unit === "milliseconds" ? "w-8" : "w-5";

  function step(direction: 1 | -1) {
    onChange(stepUnit({ date, unit, direction, useAmPm }));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      step(1);
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      step(-1);
    }
  }

  return (
    <div className="flex flex-col items-center">
      {showArrowButtons ? (
        <button type="button" tabIndex={-1} disabled={disabled} aria-label={`Increase ${UNIT_LABELS[unit]}`} className={ARROW_STYLES} onClick={() => step(1)}>
          <ChevronUp className="size-3" />
        </button>
      ) : null}
      <input
        data-slot="time-picker-segment"
        inputMode="numeric"
        aria-label={UNIT_LABELS[unit]}
        disabled={disabled}
        value={padUnit(shown, unit)}
        className={cn(SEGMENT_STYLES, width)}
        onKeyDown={handleKeyDown}
        onChange={(event) => onChange(applyTypedValue({ date, unit, typed: event.target.value, useAmPm }))}
        onFocus={(event) => event.target.select()}
      />
      {showArrowButtons ? (
        <button type="button" tabIndex={-1} disabled={disabled} aria-label={`Decrease ${UNIT_LABELS[unit]}`} className={ARROW_STYLES} onClick={() => step(-1)}>
          <ChevronDown className="size-3" />
        </button>
      ) : null}
    </div>
  );
}

interface MeridiemProps {
  date: Date;
  disabled: boolean;
  onChange: (next: Date) => void;
}

function MeridiemSegment({ date, disabled, onChange }: MeridiemProps) {
  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      onChange(toggleMeridiem(date));
    }
  }

  return (
    <button
      type="button"
      data-slot="time-picker-meridiem"
      aria-label="AM or PM"
      disabled={disabled}
      className={cn(SEGMENT_STYLES, "w-7 cursor-pointer caret-auto")}
      onClick={() => onChange(toggleMeridiem(date))}
      onKeyDown={handleKeyDown}
    >
      {isAfternoon(date) ? PM_LABEL : AM_LABEL}
    </button>
  );
}

function TimePicker({
  value,
  onValueChange,
  precision = DEFAULT_PRECISION,
  useAmPm = false,
  disabled = false,
  showArrowButtons = false,
}: TimePickerProps) {
  const date = value ?? new Date(new Date().setHours(0, 0, 0, 0));
  const emit = (next: Date) => onValueChange?.(next);

  return (
    <div
      role="group"
      aria-label="Time"
      data-slot="time-picker"
      className={cn(
        "inline-flex h-[var(--frte-control-height-md)] items-center gap-0.5 rounded-sm border border-border-strong bg-surface-raised px-1.5 text-body text-fg",
        showArrowButtons ? "h-auto py-0.5" : "",
        disabled ? "cursor-not-allowed opacity-50" : "",
      )}
    >
      {PRECISION_UNITS[precision].map((unit, index) => (
        <div key={unit} className="flex items-center gap-0.5">
          {index > 0 ? <span className="text-fg-muted">{unit === "milliseconds" ? "." : ":"}</span> : null}
          <TimeSegment
            date={date}
            unit={unit}
            useAmPm={useAmPm}
            disabled={disabled}
            showArrowButtons={showArrowButtons}
            onChange={emit}
          />
        </div>
      ))}
      {useAmPm ? <MeridiemSegment date={date} disabled={disabled} onChange={emit} /> : null}
    </div>
  );
}

export { TimePicker };
