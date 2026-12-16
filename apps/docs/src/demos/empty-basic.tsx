'use client';

import { DatabaseZap } from 'lucide-react';

import { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@splitscale/ferrite';

export function EmptyBasic() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><DatabaseZap /></EmptyMedia>
        <EmptyTitle>No datasets</EmptyTitle>
        <EmptyDescription>Connect a source to start ingesting data.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent><Button intent="primary">Connect source</Button></EmptyContent>
    </Empty>
  );
}
