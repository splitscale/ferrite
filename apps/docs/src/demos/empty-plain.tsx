'use client';

import { SearchX } from 'lucide-react';

import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@splitscale/ferrite';

export function EmptyPlain() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia><SearchX /></EmptyMedia>
        <EmptyTitle>No matching runs</EmptyTitle>
        <EmptyDescription>Adjust the time range or filters.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
