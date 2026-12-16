'use client';

import { buildRamp, RAMP_NAMES } from '@/lib/helpers/palette';

export function ThemingPalette() {
  return (
    <div className="flex w-full flex-col gap-3">
      {RAMP_NAMES.map((name) => (
        <div key={name} className="grid grid-cols-5 gap-2">
          {buildRamp(name).map((swatch) => (
            <div key={swatch.token} className="flex flex-col gap-1">
              <div
                className="h-8 rounded-sm border border-border"
                style={{ background: swatch.cssVar }}
              />
              <span className="font-mono text-2xs text-fg-muted">{swatch.token}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
