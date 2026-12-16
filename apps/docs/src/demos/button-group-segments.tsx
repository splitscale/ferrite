'use client';

import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '@splitscale/ferrite';

export function ButtonGroupSegments() {
  return (
    <ButtonGroup>
      <ButtonGroupText>Pipeline</ButtonGroupText>
      <Button variant="outline">Pause</Button>
      <Button variant="outline">Retry</Button>
      <ButtonGroupSeparator />
      <Button variant="outline" intent="danger">Cancel</Button>
    </ButtonGroup>
  );
}
