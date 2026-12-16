'use client';

import { Input } from '@splitscale/ferrite';

export function InputSizes() {
  return (
    <div className="flex w-72 flex-col gap-3">
      <Input size="sm" placeholder="Small filter" />
      <Input size="default" placeholder="Default filter" />
      <Input size="lg" placeholder="Large filter" />
    </div>
  );
}
