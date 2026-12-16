'use client';

import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from '@splitscale/ferrite';

export function NumberFieldBasic() {
  return (
    <NumberField defaultValue={8} min={1} max={64} className="w-40">
      <NumberFieldGroup>
        <NumberFieldDecrement />
        <NumberFieldInput aria-label="Worker count" />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  );
}
