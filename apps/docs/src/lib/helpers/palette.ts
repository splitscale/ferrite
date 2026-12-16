const STEPS = [1, 2, 3, 4, 5] as const;

export const RAMP_NAMES = ['ink', 'steel', 'frost', 'primary', 'success', 'warning', 'danger'] as const;

export type RampName = (typeof RAMP_NAMES)[number];

export interface Swatch {
  readonly token: string;
  readonly cssVar: string;
}

export function buildRamp(name: RampName): ReadonlyArray<Swatch> {
  return STEPS.map((step) => ({
    token: `${name}-${step}`,
    cssVar: `var(--color-${name}-${step})`,
  }));
}
