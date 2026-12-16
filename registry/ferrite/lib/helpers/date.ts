import { endOfDay, format, isAfter, isBefore, isValid, parse, startOfDay } from "date-fns";
import type { DateBounds, DateRangeValue, ParseOptions } from "@/registry/ferrite/lib/types/date";

const RANGE_SEPARATOR = " – ";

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

export { RANGE_SEPARATOR, isWithinBounds, parseBoundedDate, formatDate, formatRange, disabledMatchers };
