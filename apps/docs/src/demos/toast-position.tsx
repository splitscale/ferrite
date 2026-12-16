'use client';

import { Button, useToast } from '@splitscale/ferrite';

const POSITIONS = [
  { position: 'top-left', label: 'Top left' },
  { position: 'top', label: 'Top' },
  { position: 'top-right', label: 'Top right' },
  { position: 'bottom-left', label: 'Bottom left' },
  { position: 'bottom', label: 'Bottom' },
  { position: 'bottom-right', label: 'Bottom right' },
] as const;

export function ToastPositions() {
  const { toast } = useToast();

  return (
    <div className="grid grid-cols-3 gap-2">
      {POSITIONS.map(({ position, label }) => (
        <Button
          key={position}
          variant="outline"
          onClick={() => toast({ title: 'Deployment queued', description: `Shown at the ${label.toLowerCase()}.`, position })}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
