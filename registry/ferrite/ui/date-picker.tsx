"use client";

import { isBefore } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/registry/ferrite/ui/calendar";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/ferrite/ui/input-group";
import { useSyncedText } from "@/registry/ferrite/hooks/use-synced-text";
import { RANGE_SEPARATOR, disabledMatchers, formatDate, formatRange, parseBoundedDate } from "@/registry/ferrite/lib/helpers/date";
import type { DateBounds, DateRangeValue } from "@/registry/ferrite/lib/types/date";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ferrite/ui/popover";

const DEFAULT_FORMAT = "yyyy-MM-dd";
const DEFAULT_PLACEHOLDER = "Select date";
const DEFAULT_RANGE_PLACEHOLDER = "Select date range";
const RANGE_MONTHS = 2;
const SINGLE_MONTHS = 1;

interface PickerBaseProps extends DateBounds {
  placeholder?: string;
  formatStr?: string;
  disabled?: boolean;
}

export type { DateRangeValue };

export interface DatePickerProps extends PickerBaseProps {
  value?: Date;
  onValueChange?: (value: Date | undefined) => void;
}

export interface DateRangePickerProps extends PickerBaseProps {
  value?: DateRangeValue;
  onValueChange?: (value: DateRangeValue | undefined) => void;
}

interface ParseOptions extends DateBounds {
  text: string;
  formatStr: string;
}

interface PickerShellProps {
  text: string;
  placeholder: string;
  disabled: boolean;
  onTextChange: (text: string) => void;
  onTextBlur: () => void;
  children: React.ReactNode;
}

function PickerShell({ text, placeholder, disabled, onTextChange, onTextBlur, children }: PickerShellProps) {
  return (
    <Popover>
      <InputGroup data-slot="date-picker">
        <InputGroupInput
          value={text}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) => onTextChange(event.target.value)}
          onBlur={onTextBlur}
        />
        <InputGroupAddon align="inline-end">
          <PopoverTrigger
            disabled={disabled}
            render={<InputGroupButton size="icon-sm" aria-label="Open calendar" />}
          >
            <CalendarIcon />
          </PopoverTrigger>
        </InputGroupAddon>
      </InputGroup>
      <PopoverContent align="end" className="w-auto p-2">
        {children}
      </PopoverContent>
    </Popover>
  );
}

function DatePicker({
  value,
  onValueChange,
  placeholder = DEFAULT_PLACEHOLDER,
  formatStr = DEFAULT_FORMAT,
  minDate,
  maxDate,
  disabled = false,
}: DatePickerProps) {
  const formatted = formatDate(value, formatStr);
  const [text, setText] = useSyncedText(formatted);

  function handleTextChange(next: string) {
    setText(next);
    const parsed = parseBoundedDate({ text: next, formatStr, minDate, maxDate });
    if (parsed) onValueChange?.(parsed);
    if (next.trim() === "") onValueChange?.(undefined);
  }

  return (
    <PickerShell
      text={text}
      placeholder={placeholder}
      disabled={disabled}
      onTextChange={handleTextChange}
      onTextBlur={() => setText(formatted)}
    >
      <Calendar
        mode="single"
        numberOfMonths={SINGLE_MONTHS}
        selected={value}
        defaultMonth={value}
        onSelect={onValueChange}
        disabled={disabledMatchers({ minDate, maxDate })}
      />
    </PickerShell>
  );
}

function DateRangePicker({
  value,
  onValueChange,
  placeholder = DEFAULT_RANGE_PLACEHOLDER,
  formatStr = DEFAULT_FORMAT,
  minDate,
  maxDate,
  disabled = false,
}: DateRangePickerProps) {
  const formatted = formatRange(value, formatStr);
  const [text, setText] = useSyncedText(formatted);

  function handleTextChange(next: string) {
    setText(next);
    if (next.trim() === "") {
      onValueChange?.(undefined);
      return;
    }
    const [fromText = "", toText] = next.split(RANGE_SEPARATOR);
    const from = parseBoundedDate({ text: fromText, formatStr, minDate, maxDate });
    const to = toText === undefined ? undefined : parseBoundedDate({ text: toText, formatStr, minDate, maxDate });
    if (from && to && !isBefore(to, from)) onValueChange?.({ from, to });
  }

  return (
    <PickerShell
      text={text}
      placeholder={placeholder}
      disabled={disabled}
      onTextChange={handleTextChange}
      onTextBlur={() => setText(formatted)}
    >
      <Calendar
        mode="range"
        numberOfMonths={RANGE_MONTHS}
        selected={value?.from ? { from: value.from, to: value.to } : undefined}
        defaultMonth={value?.from}
        onSelect={onValueChange}
        disabled={disabledMatchers({ minDate, maxDate })}
      />
    </PickerShell>
  );
}

export { DatePicker, DateRangePicker };
