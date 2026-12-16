'use client';

import { DotMatrix } from '@splitscale/ferrite';

const PATTERNS = ['wave', 'ripple', 'scan', 'orbit'] as const;

export function DotMatrixPatterns() {
  return (
    <div className="flex gap-10">
      {PATTERNS.map((pattern) => (
        <div key={pattern} className="flex flex-col items-center gap-2">
          <DotMatrix pattern={pattern} size="lg" aria-label={`Loading, ${pattern} pattern`} />
          <span className="font-mono text-2xs text-fg-muted">{pattern}</span>
        </div>
      ))}
    </div>
  );
}
