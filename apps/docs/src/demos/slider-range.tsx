'use client';

import { Slider } from '@splitscale/ferrite';

export function SliderRange() {
  return <Slider defaultValue={[20, 75]} min={0} max={100} intent="success" className="w-72" />;
}
