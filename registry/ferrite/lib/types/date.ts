export interface DateRangeValue {
  from?: Date;
  to?: Date;
}

export interface DateBounds {
  minDate?: Date;
  maxDate?: Date;
}

export interface ParseOptions extends DateBounds {
  text: string;
  formatStr: string;
}
