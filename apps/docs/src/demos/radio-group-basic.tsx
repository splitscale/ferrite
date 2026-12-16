'use client';

import { Label, RadioGroup, RadioGroupItem } from '@splitscale/ferrite';

const LEVELS = ['debug', 'info', 'warn', 'error'] as const;

export function RadioGroupBasic() {
  return (
    <RadioGroup defaultValue="info">
      {LEVELS.map((level) => (
        <Label key={level} className="flex items-center gap-2">
          <RadioGroupItem value={level} />
          {level}
        </Label>
      ))}
    </RadioGroup>
  );
}
