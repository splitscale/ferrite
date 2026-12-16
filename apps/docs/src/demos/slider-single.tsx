'use client';

import { Slider } from '@splitscale/ferrite';

export function SliderSingle() {
  return <Slider defaultValue={40} min={0} max={100} aria-label="CPU limit" className="w-72" />;
}
