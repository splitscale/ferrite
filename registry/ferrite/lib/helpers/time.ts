import type { StepOptions, TimeOption, TimeUnit, TypedDigits, UnitOptions } from "@/registry/ferrite/lib/types/time";

const HOURS_IN_DAY = 24;
const HOURS_IN_HALF_DAY = 12;
const SEXAGESIMAL_BASE = 60;
const MILLISECONDS_IN_SECOND = 1000;
const MILLISECOND_DIGITS = 3;
const PAIR_DIGITS = 2;
const DECIMAL_BASE = 10;
const TIME_PATTERN = /^\s*(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?\s*(am|pm|a|p)?\s*$/i;

const UNIT_LIMITS: Record<TimeUnit, number> = {
  hours: HOURS_IN_DAY,
  minutes: SEXAGESIMAL_BASE,
  seconds: SEXAGESIMAL_BASE,
  milliseconds: MILLISECONDS_IN_SECOND,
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

function stepUnit({ date, unit, amount, useAmPm }: StepOptions) {
  const current = readUnit(date, unit);
  if (unit === "hours" && useAmPm) {
    const base = isAfternoon(date) ? HOURS_IN_HALF_DAY : 0;
    return writeUnit(date, unit, base + wrap(current - base + amount, HOURS_IN_HALF_DAY));
  }
  return writeUnit(date, unit, wrap(current + amount, UNIT_LIMITS[unit]));
}

function toggleMeridiem(date: Date) {
  return writeUnit(date, "hours", wrap(date.getHours() + HOURS_IN_HALF_DAY, HOURS_IN_DAY));
}

function getUnitBounds({ unit, useAmPm }: UnitOptions) {
  if (unit === "hours" && useAmPm) return { min: 1, max: HOURS_IN_HALF_DAY };
  return { min: 0, max: UNIT_LIMITS[unit] - 1 };
}

function getDisplayAmount({ date, unit, useAmPm }: UnitOptions & { date: Date }) {
  const amount = readUnit(date, unit);
  return unit === "hours" && useAmPm ? toDisplayHour(amount) : amount;
}

function writeDisplayAmount({ date, unit, useAmPm, amount }: UnitOptions & { date: Date; amount: number }) {
  if (unit !== "hours" || !useAmPm) return writeUnit(date, unit, amount);
  const base = isAfternoon(date) ? HOURS_IN_HALF_DAY : 0;
  return writeUnit(date, unit, base + (amount % HOURS_IN_HALF_DAY));
}

function typeDigit({ digits, digit, unit, useAmPm }: UnitOptions & { digits: string; digit: string }): TypedDigits {
  const { max } = getUnitBounds({ unit, useAmPm });
  const maxDigits = String(max).length;
  const extended = digits + digit;
  const isTooLarge = extended.length > maxDigits || Number(extended) > max;
  const next = isTooLarge ? digit : extended;
  const amount = Number(next);
  return { digits: next, amount, isComplete: next.length === maxDigits || amount * DECIMAL_BASE > max };
}

function startOfDay() {
  return new Date(new Date().setHours(0, 0, 0, 0));
}

function parseTime({ text, date }: { text: string; date: Date }) {
  const match = TIME_PATTERN.exec(text);
  if (!match) return null;
  const [, hourText, minuteText, secondText = "0", fraction = "0", meridiem] = match;
  const typedHour = Number(hourText);
  const isTwelveHour = meridiem !== undefined;
  if (Number(minuteText) >= SEXAGESIMAL_BASE || Number(secondText) >= SEXAGESIMAL_BASE) return null;
  if (typedHour >= HOURS_IN_DAY || (isTwelveHour && (typedHour < 1 || typedHour > HOURS_IN_HALF_DAY))) return null;
  const afternoon = meridiem?.toLowerCase().startsWith("p") ? HOURS_IN_HALF_DAY : 0;
  const hours = isTwelveHour ? (typedHour % HOURS_IN_HALF_DAY) + afternoon : typedHour;
  const next = new Date(date);
  next.setHours(hours, Number(minuteText), Number(secondText), Number(fraction.padEnd(MILLISECOND_DIGITS, "0")));
  return next;
}

function buildTimeOptions({ date, unit, useAmPm, step }: UnitOptions & { date: Date; step: number }): TimeOption[] {
  const { min, max } = getUnitBounds({ unit, useAmPm });
  const current = getDisplayAmount({ date, unit, useAmPm });
  const isTwelveHour = unit === "hours" && useAmPm;
  const regular = Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, index) => min + index * step);
  const amounts = isTwelveHour ? [max, ...regular.slice(0, -1)] : regular;
  const complete = amounts.includes(current) ? amounts : [...amounts, current].sort((a, b) => a - b);
  return complete.map((value) => ({ value, label: padUnit(value, unit) }));
}

export {
  buildTimeOptions,
  getDisplayAmount,
  getUnitBounds,
  isAfternoon,
  padUnit,
  parseTime,
  startOfDay,
  stepUnit,
  toggleMeridiem,
  typeDigit,
  writeDisplayAmount,
};
