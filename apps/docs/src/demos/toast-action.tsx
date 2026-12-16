'use client';

import { Button, useToast } from '@splitscale/ferrite';

export function ToastAction() {
  const { toast } = useToast();

  return (
    <>
      <Button
        onClick={() =>
          toast({
            title: 'Dataset archived',
            description: 'events_2026_q2 moved to cold storage.',
            action: { label: 'Undo', onClick: () => undefined },
          })
        }
      >
        Archive dataset
      </Button>
    </>
  );
}
