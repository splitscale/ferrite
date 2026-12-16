export type TimePrecision = "minute" | "second" | "millisecond";

export type TimeUnit = "hours" | "minutes" | "seconds" | "milliseconds";

export interface StepOptions {
  date: Date;
  unit: TimeUnit;
  amount: number;
  useAmPm: boolean;
}

export interface UnitOptions {
  unit: TimeUnit;
  useAmPm: boolean;
}

export interface TypedDigits {
  digits: string;
  amount: number;
  isComplete: boolean;
}

export interface TimeOption {
  value: number;
  label: string;
}
