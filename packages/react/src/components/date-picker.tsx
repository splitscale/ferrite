import { endOfDay, format, isAfter, isBefore, isValid, parse, startOfDay } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Calendar } from "@/components/calendar";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/popover";

const DEFAULT_FORMAT = "yyyy-MM-dd";
const DEFAULT_PLACEHOLDER = "Select date";
const DEFAULT_RANGE_PLACEHOLDER = "Select date range";
const RANGE_SEPARATOR = " – ";
const RANGE_MONTHS = 2;
const SINGLE_MONTHS = 1;

export interface DateRangeValue {
  from?: Date;
  to?: Date;
}

interface DateBounds {
  minDate?: Date;
  maxDate?: Date;
}

interface PickerBaseProps extends DateBounds {
  placeholder?: string;
  formatStr?: string;
  disabled?: boolean;
}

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

function isWithinBounds(date: Date, { minDate, maxDate }: DateBounds) {
  const belowMin = minDate !== undefined && isBefore(date, startOfDay(minDate));
  const aboveMax = maxDate !== undefined && isAfter(date, endOfDay(maxDate));
  return !belowMin && !aboveMax;
}

function parseBoundedDate({ text, formatStr, ...bounds }: ParseOptions) {
  const parsed = parse(text.trim(), formatStr, new Date());
  return isValid(parsed) && isWithinBounds(parsed, bounds) ? parsed : undefined;
}

function formatDate(date: Date | undefined, formatStr: string) {
  return date ? format(date, formatStr) : "";
}

function formatRange(value: DateRangeValue | undefined, formatStr: string) {
  if (!value?.from) return "";
  const start = formatDate(value.from, formatStr);
  return value.to ? `${start}${RANGE_SEPARATOR}${formatDate(value.to, formatStr)}` : start;
}

function disabledMatchers({ minDate, maxDate }: DateBounds) {
  return [...(minDate ? [{ before: minDate }] : []), ...(maxDate ? [{ after: maxDate }] : [])];
}

function useSyncedText(formatted: string) {
  const [text, setText] = useState(formatted);
  useEffect(() => setText(formatted), [formatted]);
  return [text, setText] as const;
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
