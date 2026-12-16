import { useMemo } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/combobox";

export interface TimezoneSelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  showLocalTimezone?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

interface TimezoneOption {
  value: string;
  label: string;
  offset: string;
}

const DEFAULT_PLACEHOLDER = "Select timezone";
const EMPTY_MESSAGE = "No timezone found";
const OFFSET_PART_TYPE = "timeZoneName";
const LOCALE = "en-US";

function readOffset(timeZone: string) {
  const parts = new Intl.DateTimeFormat(LOCALE, { timeZone, timeZoneName: "shortOffset" }).formatToParts(new Date());
  return parts.find((part) => part.type === OFFSET_PART_TYPE)?.value ?? "";
}

function toOption(timeZone: string): TimezoneOption {
  return { value: timeZone, label: timeZone.replaceAll("_", " "), offset: readOffset(timeZone) };
}

function localTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function buildOptions(showLocalTimezone: boolean) {
  const options = Intl.supportedValuesOf("timeZone").map(toOption);
  if (!showLocalTimezone) return options;
  const local = localTimeZone();
  const localOption = { ...toOption(local), label: `${toOption(local).label} (Local)` };
  return [localOption, ...options.filter((option) => option.value !== local)];
}

function TimezoneSelect({
  value,
  onValueChange,
  showLocalTimezone = false,
  placeholder = DEFAULT_PLACEHOLDER,
  disabled = false,
}: TimezoneSelectProps) {
  const options = useMemo(() => buildOptions(showLocalTimezone), [showLocalTimezone]);
  const selected = options.find((option) => option.value === value) ?? null;

  return (
    <Combobox
      items={options}
      value={selected}
      disabled={disabled}
      onValueChange={(next) => {
        if (next) onValueChange?.(next.value);
      }}
    >
      <ComboboxInput placeholder={placeholder} />
      <ComboboxContent>
        <ComboboxEmpty>{EMPTY_MESSAGE}</ComboboxEmpty>
        <ComboboxList>
          {(option: TimezoneOption) => (
            <ComboboxItem key={option.value} value={option}>
              <span className="truncate">{option.label}</span>
              <span className="ml-auto pl-4 text-body-sm text-fg-muted">{option.offset}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export { TimezoneSelect };
