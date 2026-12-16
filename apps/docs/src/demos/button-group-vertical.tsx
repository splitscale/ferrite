'use client';

import { Button, ButtonGroup } from '@splitscale/ferrite';

export function ButtonGroupVertical() {
  return (
    <ButtonGroup orientation="vertical">
      <Button variant="outline">Deploy to staging</Button>
      <Button variant="outline">Deploy to production</Button>
      <Button variant="outline">Roll back</Button>
    </ButtonGroup>
  );
}
