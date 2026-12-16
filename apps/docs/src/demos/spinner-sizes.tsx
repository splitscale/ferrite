'use client';

import { Spinner } from '@splitscale/ferrite';

const VARIANTS = ['default', 'dot-matrix'] as const;
const SIZES = ['sm', 'default', 'lg'] as const;

export function SpinnerSizes() {
  return (
    <div className="flex flex-col gap-4">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex items-center gap-4">
          {SIZES.map((size) => (
            <Spinner key={size} variant={variant} size={size} intent="primary" />
          ))}
        </div>
      ))}
    </div>
  );
}
