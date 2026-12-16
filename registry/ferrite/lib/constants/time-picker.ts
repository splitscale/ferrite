import type { TimePrecision, TimeUnit } from "@/registry/ferrite/lib/types/time";

export const DEFAULT_PRECISION: TimePrecision = "minute";
export const DEFAULT_MINUTE_STEP = 5;
export const AM_LABEL = "AM";
export const PM_LABEL = "PM";

export const UNIT_LABELS: Readonly<Record<TimeUnit, string>> = {
  hours: "Hours",
  minutes: "Minutes",
  seconds: "Seconds",
  milliseconds: "Milliseconds",
};

export const UNIT_PLACEHOLDERS: Readonly<Record<TimeUnit, string>> = {
  hours: "--",
  minutes: "--",
  seconds: "--",
  milliseconds: "---",
};

export const PAGE_STEPS: Readonly<Record<TimeUnit, number>> = {
  hours: 3,
  minutes: 15,
  seconds: 15,
  milliseconds: 100,
};

export const OPTION_STEPS: Readonly<Record<TimeUnit, number>> = {
  hours: 1,
  minutes: DEFAULT_MINUTE_STEP,
  seconds: 5,
  milliseconds: 100,
};

export const PRECISION_UNITS: Readonly<Record<TimePrecision, readonly TimeUnit[]>> = {
  minute: ["hours", "minutes"],
  second: ["hours", "minutes", "seconds"],
  millisecond: ["hours", "minutes", "seconds", "milliseconds"],
};
