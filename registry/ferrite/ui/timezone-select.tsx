"use client";

import { useMemo } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/registry/ferrite/ui/combobox";
import { buildOptions } from "@/registry/ferrite/lib/helpers/timezone";
import type { TimezoneOption } from "@/registry/ferrite/lib/types/timezone";

export interface TimezoneSelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  showLocalTimezone?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

const DEFAULT_PLACEHOLDER = "Select timezone";
const EMPTY_MESSAGE = "No timezone found";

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
