'use client';

import { Spinner } from '@splitscale/ferrite';

const VARIANTS = ['default', 'dot-matrix'] as const;
const VALUES = [0.25, 0.5, 0.9] as const;

export function SpinnerValue() {
  return (
    <div className="flex flex-col gap-4">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex items-center gap-4">
          {VALUES.map((value) => (
            <Spinner key={value} variant={variant} size="lg" intent="primary" value={value} aria-label="Export progress" />
          ))}
        </div>
      ))}
    </div>
  );
}
