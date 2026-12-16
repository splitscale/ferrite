import { ChevronDown, ChevronUp } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

export type TimePrecision = "minute" | "second" | "millisecond";

export interface TimePickerProps {
  value?: Date;
  onValueChange?: (value: Date) => void;
  precision?: TimePrecision;
  useAmPm?: boolean;
  disabled?: boolean;
  showArrowButtons?: boolean;
}

type TimeUnit = "hours" | "minutes" | "seconds" | "milliseconds";

const HOURS_IN_DAY = 24;
const HOURS_IN_HALF_DAY = 12;
const SEXAGESIMAL_BASE = 60;
const MILLISECONDS_IN_SECOND = 1000;
const MILLISECOND_DIGITS = 3;
const PAIR_DIGITS = 2;
const PM_LABEL = "PM";
const AM_LABEL = "AM";
const DEFAULT_PRECISION: TimePrecision = "minute";

const SEGMENT_STYLES =
  "h-full rounded-xs bg-transparent text-center font-mono text-body text-fg outline-none caret-transparent focus:bg-primary focus:text-on-intent disabled:cursor-not-allowed disabled:text-fg-disabled";

const ARROW_STYLES =
  "inline-flex h-3 w-full cursor-pointer items-center justify-center rounded-xs text-fg-muted outline-none hover:bg-surface-hover active:bg-surface-active disabled:cursor-not-allowed disabled:opacity-50";

const UNIT_LIMITS: Record<TimeUnit, number> = {
  hours: HOURS_IN_DAY,
  minutes: SEXAGESIMAL_BASE,
  seconds: SEXAGESIMAL_BASE,
  milliseconds: MILLISECONDS_IN_SECOND,
};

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

function readUnit(date: Date, unit: TimeUnit) {
  if (unit === "hours") return date.getHours();
  if (unit === "minutes") return date.getMinutes();
  if (unit === "seconds") return date.getSeconds();
  return date.getMilliseconds();
}

function writeUnit(date: Date, unit: TimeUnit, amount: number) {
  const next = new Date(date);
  if (unit === "hours") next.setHours(amount);
  if (unit === "minutes") next.setMinutes(amount);
  if (unit === "seconds") next.setSeconds(amount);
  if (unit === "milliseconds") next.setMilliseconds(amount);
  return next;
}

function wrap(amount: number, limit: number) {
  return ((amount % limit) + limit) % limit;
}

function isAfternoon(date: Date) {
  return date.getHours() >= HOURS_IN_HALF_DAY;
}

function toDisplayHour(hours: number) {
  return hours % HOURS_IN_HALF_DAY === 0 ? HOURS_IN_HALF_DAY : hours % HOURS_IN_HALF_DAY;
}

function padUnit(amount: number, unit: TimeUnit) {
  const digits = unit === "milliseconds" ? MILLISECOND_DIGITS : PAIR_DIGITS;
  return String(amount).padStart(digits, "0");
}

interface StepOptions {
  date: Date;
  unit: TimeUnit;
  direction: 1 | -1;
  useAmPm: boolean;
}

function stepUnit({ date, unit, direction, useAmPm }: StepOptions) {
  const current = readUnit(date, unit);
  if (unit === "hours" && useAmPm) {
    const base = isAfternoon(date) ? HOURS_IN_HALF_DAY : 0;
    return writeUnit(date, unit, base + wrap(current - base + direction, HOURS_IN_HALF_DAY));
  }
  return writeUnit(date, unit, wrap(current + direction, UNIT_LIMITS[unit]));
}

function toggleMeridiem(date: Date) {
  return writeUnit(date, "hours", wrap(date.getHours() + HOURS_IN_HALF_DAY, HOURS_IN_DAY));
}

interface TypedOptions {
  date: Date;
  unit: TimeUnit;
  typed: string;
  useAmPm: boolean;
}

function applyTypedValue({ date, unit, typed, useAmPm }: TypedOptions) {
  const digits = typed.replace(/\D/g, "");
  const maxDigits = unit === "milliseconds" ? MILLISECOND_DIGITS : PAIR_DIGITS;
  const parsed = Number(digits.slice(-maxDigits));
  if (digits === "" || Number.isNaN(parsed)) return date;
  if (unit === "hours" && useAmPm) {
    const base = isAfternoon(date) ? HOURS_IN_HALF_DAY : 0;
    return writeUnit(date, unit, base + (parsed % HOURS_IN_HALF_DAY));
  }
  return writeUnit(date, unit, Math.min(parsed, UNIT_LIMITS[unit] - 1));
}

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
