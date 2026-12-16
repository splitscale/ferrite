export type TimePrecision = "minute" | "second" | "millisecond";

export type TimeUnit = "hours" | "minutes" | "seconds" | "milliseconds";

export interface StepOptions {
  date: Date;
  unit: TimeUnit;
  direction: 1 | -1;
  useAmPm: boolean;
}

export interface TypedOptions {
  date: Date;
  unit: TimeUnit;
  typed: string;
  useAmPm: boolean;
}
