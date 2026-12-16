import type { StepOptions, TimeUnit, TypedOptions } from "@/registry/ferrite/lib/types/time";

const HOURS_IN_DAY = 24;
const HOURS_IN_HALF_DAY = 12;
const SEXAGESIMAL_BASE = 60;
const MILLISECONDS_IN_SECOND = 1000;
const MILLISECOND_DIGITS = 3;
const PAIR_DIGITS = 2;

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

export { readUnit, writeUnit, wrap, isAfternoon, toDisplayHour, padUnit, stepUnit, toggleMeridiem, applyTypedValue };
