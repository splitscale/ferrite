'use client';

import { Button } from '@splitscale/ferrite';

export function ButtonVariants() {
  return (
    <>
      <Button intent="primary">Default</Button>
      <Button variant="outline" intent="primary">Outline</Button>
      <Button variant="ghost" intent="primary">Ghost</Button>
      <Button variant="link" intent="primary">Link</Button>
      <Button intent="primary" loading>Saving</Button>
    </>
  );
}
