'use client';

import { Spinner } from '@splitscale/ferrite';

export function SpinnerSizes() {
  return (
    <>
      <Spinner size="sm" intent="primary" />
      <Spinner size="default" intent="primary" />
      <Spinner size="lg" intent="primary" />
    </>
  );
}
