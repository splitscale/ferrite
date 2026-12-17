"use client";

import { useId } from "react";
import {
  Field,
  FieldLabel,
  NativeSelect,
  NativeSelectOption,
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@splitscale/ferrite";

export type SelectFieldProps<Value extends string> = {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onValueChange: (value: Value) => void;
};

export function SelectField<Value extends string>({ label, value, options, onValueChange }: SelectFieldProps<Value>) {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NativeSelect id={id} value={value} onChange={(event) => onValueChange(event.target.value as Value)}>
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  );
}

export type NumberInputProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onValueChange: (value: number) => void;
};

export function NumberInput({ label, value, min, max, step = 1, onValueChange }: NumberInputProps) {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NumberField id={id} value={value} min={min} max={max} step={step} onValueChange={(next) => onValueChange(next ?? min)}>
        <NumberFieldGroup>
          <NumberFieldInput />
          <NumberFieldDecrement />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </Field>
  );
}
