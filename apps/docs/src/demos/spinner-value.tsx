'use client';

import { Spinner } from '@splitscale/ferrite';

export function SpinnerValue() {
  return (
    <>
      <Spinner intent="primary" value={0.25} />
      <Spinner intent="primary" value={0.5} />
      <Spinner intent="success" value={0.9} />
    </>
  );
}
