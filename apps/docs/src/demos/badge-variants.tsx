'use client';

import { Badge } from '@splitscale/ferrite';

export function BadgeVariants() {
  return (
    <>
      <Badge variant="default" intent="primary">default</Badge>
      <Badge variant="outline" intent="primary">outline</Badge>
      <Badge variant="ghost" intent="primary">ghost</Badge>
    </>
  );
}
