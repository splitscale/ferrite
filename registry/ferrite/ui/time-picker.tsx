"use client";

import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import { useRef, useState, type ClipboardEvent, type ComponentProps, type KeyboardEvent } from "react";
import { Button } from "@/registry/ferrite/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ferrite/ui/popover";
import { TimePickerColumns } from "@/registry/ferrite/ui/time-picker-columns";
import { useTimeSegment } from "@/registry/ferrite/hooks/use-time-segment";
import {
  AM_LABEL,
  DEFAULT_MINUTE_STEP,
  DEFAULT_PRECISION,
  PM_LABEL,
  PRECISION_UNITS,
  UNIT_LABELS,
  UNIT_PLACEHOLDERS,
} from "@/registry/ferrite/lib/constants/time-picker";
import { focusSibling } from "@/registry/ferrite/lib/helpers/focus";
import { getDisplayAmount, isAfternoon, padUnit, parseTime, startOfDay, stepUnit, toggleMeridiem } from "@/registry/ferrite/lib/helpers/time";
import type { TimePrecision, TimeUnit } from "@/registry/ferrite/lib/types/time";
import { cn } from "@/registry/ferrite/lib/utils";

export type { TimePrecision };

export interface TimePickerProps
  extends Pick<ComponentProps<"div">, "className" | "aria-label" | "aria-labelledby" | "aria-describedby"> {
  id?: string;
  value?: Date;
  onValueChange?: (value: Date) => void;
  precision?: TimePrecision;
  useAmPm?: boolean;
  minuteStep?: number;
  disabled?: boolean;
  showArrowButtons?: boolean;
}

const SEGMENT_SELECTOR = "[data-time-segment]";

const SEGMENT_STYLES =
  "h-5 cursor-default rounded-xs bg-transparent text-center font-mono text-body tabular-nums text-fg outline-none caret-transparent selection:bg-transparent hover:bg-surface-hover focus:bg-primary focus:text-on-intent disabled:cursor-not-allowed disabled:bg-transparent disabled:text-fg-disabled";

const STEPPER_STYLES =
  "inline-flex h-3 w-5 cursor-pointer items-center justify-center rounded-xs text-fg-muted outline-none hover:bg-surface-hover hover:text-fg active:bg-surface-active disabled:cursor-not-allowed";

interface SegmentProps {
  id?: string;
  date: Date | undefined;
  unit: TimeUnit;
  useAmPm: boolean;
  disabled: boolean;
  onChange: (next: Date) => void;
  onActivate: (unit: TimeUnit) => void;
}

function TimeSegment({ id, date, unit, useAmPm, disabled, onChange, onActivate }: SegmentProps) {
  const { draft, min, max, handleChange, handleKeyDown, clearDraft } = useTimeSegment({ date, unit, useAmPm, onChange });
  const amount = date ? getDisplayAmount({ date, unit, useAmPm }) : undefined;
  const shown = draft === null ? amount : draft === "" ? undefined : Number(draft);

  return (
    <input
      id={id}
      data-slot="time-picker-segment"
      data-time-segment=""
      role="spinbutton"
      inputMode="numeric"
      autoComplete="off"
      aria-label={UNIT_LABELS[unit]}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={amount}
      aria-valuetext={amount === undefined ? "Empty" : padUnit(amount, unit)}
      disabled={disabled}
      value={shown === undefined ? UNIT_PLACEHOLDERS[unit] : padUnit(shown, unit)}
      className={cn(SEGMENT_STYLES, unit === "milliseconds" ? "w-8" : "w-6", shown === undefined && "text-fg-muted")}
      onKeyDown={handleKeyDown}
      onChange={handleChange}
      onFocus={() => onActivate(unit)}
      onBlur={clearDraft}
    />
  );
}

interface MeridiemProps {
  date: Date | undefined;
  disabled: boolean;
  onToggle: () => void;
}

function MeridiemSegment({ date, disabled, onToggle }: MeridiemProps) {
  const label = date && isAfternoon(date) ? PM_LABEL : AM_LABEL;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const element = event.currentTarget;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") onToggle();
    else if (event.key === "ArrowLeft" || event.key === "Backspace") {
      focusSibling({ element, selector: SEGMENT_SELECTOR, offset: -1 });
    } else return;
    event.preventDefault();
  };

  return (
    <button
      type="button"
      data-slot="time-picker-meridiem"
      data-time-segment=""
      aria-label={`${label}, press to switch`}
      disabled={disabled}
      className={cn(SEGMENT_STYLES, "ml-1 w-7 cursor-pointer")}
      onClick={onToggle}
      onKeyDown={handleKeyDown}
    >
      {label}
    </button>
  );
}

interface StepperProps {
  unit: TimeUnit;
  disabled: boolean;
  onStep: (amount: 1 | -1) => void;
}

function Stepper({ unit, disabled, onStep }: StepperProps) {
  const label = UNIT_LABELS[unit].toLowerCase();
  return (
    <div className="ml-1 flex flex-col" onPointerDown={(event) => event.preventDefault()}>
      <button type="button" tabIndex={-1} disabled={disabled} aria-label={`Increase ${label}`} className={STEPPER_STYLES} onClick={() => onStep(1)}>
        <ChevronUp aria-hidden="true" className="size-3" />
      </button>
      <button type="button" tabIndex={-1} disabled={disabled} aria-label={`Decrease ${label}`} className={STEPPER_STYLES} onClick={() => onStep(-1)}>
        <ChevronDown aria-hidden="true" className="size-3" />
      </button>
    </div>
  );
}

function TimePicker({
  id,
  className,
  value,
  onValueChange,
  precision = DEFAULT_PRECISION,
  useAmPm = false,
  minuteStep = DEFAULT_MINUTE_STEP,
  disabled = false,
  showArrowButtons = false,
  "aria-label": ariaLabel = "Time",
  ...props
}: TimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeUnit, setActiveUnit] = useState<TimeUnit>("hours");
  const firstColumnRef = useRef<HTMLDivElement | null>(null);
  const units = PRECISION_UNITS[precision];
  const base = value ?? startOfDay();
  const emit = (next: Date) => onValueChange?.(next);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const key = event.key.toLowerCase();
    if (event.altKey && event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
    } else if (useAmPm && (key === "a" || key === "p") && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      if (isAfternoon(base) !== (key === "p") || !value) emit(isAfternoon(base) === (key === "p") ? base : toggleMeridiem(base));
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const pasted = parseTime({ text: event.clipboardData.getData("text"), date: base });
    if (pasted) emit(pasted);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <div
        role="group"
        aria-label={props["aria-labelledby"] ? undefined : ariaLabel}
        data-slot="time-picker"
        data-disabled={disabled || undefined}
        className={cn(
          "inline-flex h-[var(--frte-control-height-md)] w-fit items-center gap-px rounded-sm border border-border-strong bg-surface-raised pl-1.5 pr-px text-body text-fg has-[[data-time-segment]:focus]:outline-2 has-[[data-time-segment]:focus]:outline-offset-1 has-[[data-time-segment]:focus]:outline-focus data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          className,
        )}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        {...props}
      >
        {units.map((unit, index) => (
          <div key={unit} className="flex items-center">
            {index > 0 ? (
              <span aria-hidden="true" className="font-mono text-fg-muted">
                {unit === "milliseconds" ? "." : ":"}
              </span>
            ) : null}
            <TimeSegment
              id={index === 0 ? id : undefined}
              date={value}
              unit={unit}
              useAmPm={useAmPm}
              disabled={disabled}
              onChange={emit}
              onActivate={setActiveUnit}
            />
          </div>
        ))}
        {useAmPm ? <MeridiemSegment date={value} disabled={disabled} onToggle={() => emit(toggleMeridiem(base))} /> : null}
        {showArrowButtons ? (
          <Stepper
            unit={activeUnit}
            disabled={disabled}
            onStep={(amount) => emit(stepUnit({ date: base, unit: activeUnit, amount, useAmPm }))}
          />
        ) : null}
        <PopoverTrigger
          disabled={disabled}
          render={<Button variant="ghost" size="icon-sm" aria-label="Choose a time" className="ml-auto" />}
        >
          <Clock aria-hidden="true" />
        </PopoverTrigger>
      </div>
      <PopoverContent align="end" className="w-auto p-2" initialFocus={firstColumnRef}>
        <TimePickerColumns
          date={base}
          isEmpty={!value}
          units={units}
          useAmPm={useAmPm}
          minuteStep={minuteStep}
          onChange={emit}
          onConfirm={() => setIsOpen(false)}
          firstColumnRef={firstColumnRef}
        />
        <div className="mt-2 flex justify-between border-t border-border pt-2">
          <Button size="sm" variant="ghost" onClick={() => emit(new Date())}>
            Now
          </Button>
          <Button size="sm" intent="primary" onClick={() => setIsOpen(false)}>
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { TimePicker };
