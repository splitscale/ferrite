'use client';

import { Button } from '@splitscale/ferrite';

const INTENTS = ['none', 'primary', 'success', 'warning', 'danger'] as const;
const VARIANTS = ['default', 'outline', 'ghost'] as const;

export function ThemingShading() {
  return (
    <div className="flex flex-col gap-2">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-wrap gap-2">
          {INTENTS.map((intent) => (
            <Button key={intent} variant={variant} intent={intent}>
              {intent === 'none' ? 'Default' : intent}
            </Button>
          ))}
        </div>
      ))}
    </div>
  );
}
