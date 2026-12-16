'use client';

import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle, RadioGroup, RadioGroupItem } from '@splitscale/ferrite';

const RUNTIMES = [
  { value: 'batch', title: 'Batch', description: 'Scheduled runs over full datasets.' },
  { value: 'stream', title: 'Streaming', description: 'Continuous processing with low latency.' },
] as const;

export function FieldChoiceCards() {
  return (
    <RadioGroup defaultValue="batch" className="w-96">
      {RUNTIMES.map((runtime) => (
        <FieldLabel key={runtime.value} htmlFor={`runtime-${runtime.value}`}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{runtime.title}</FieldTitle>
              <FieldDescription>{runtime.description}</FieldDescription>
            </FieldContent>
            <RadioGroupItem id={`runtime-${runtime.value}`} value={runtime.value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  );
}
