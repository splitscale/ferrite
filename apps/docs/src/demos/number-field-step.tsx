'use client';

import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from '@splitscale/ferrite';

export function NumberFieldStep() {
  return (
    <NumberField defaultValue={250} min={0} max={1000} step={50} className="w-40">
      <NumberFieldGroup intent="primary" size="sm">
        <NumberFieldDecrement />
        <NumberFieldInput aria-label="Timeout in milliseconds" />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  );
}
