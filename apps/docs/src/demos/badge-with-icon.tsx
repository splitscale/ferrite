'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';

import { Badge } from '@splitscale/ferrite';

export function BadgeWithIcon() {
  return (
    <>
      <Badge intent="success"><CircleCheck />deployed</Badge>
      <Badge intent="danger"><CircleAlert />failed</Badge>
    </>
  );
}
