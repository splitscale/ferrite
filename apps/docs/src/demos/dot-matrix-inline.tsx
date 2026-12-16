'use client';

import { Card, CardContent, DotMatrix } from '@splitscale/ferrite';

const STAGES = [
  { name: 'Reading warehouse', pattern: 'scan' },
  { name: 'Joining customers', pattern: 'ripple' },
  { name: 'Writing partitions', pattern: 'orbit' },
] as const;

export function DotMatrixInline() {
  return (
    <Card className="w-72">
      <CardContent className="flex flex-col gap-2">
        {STAGES.map(({ name, pattern }) => (
          <div key={name} className="flex items-center gap-2 text-body">
            <DotMatrix size="sm" intent="primary" pattern={pattern} aria-label={name} />
            {name}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
