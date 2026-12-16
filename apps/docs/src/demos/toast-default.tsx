'use client';

import { Button, Toaster, useToast } from '@splitscale/ferrite';

export function ToastDefault() {
  const { toast } = useToast();

  return (
    <>
      <Button
        onClick={() =>
          toast({ title: 'Deployment queued', description: 'api-gateway v2.14.0 to production.' })
        }
      >
        Deploy
      </Button>
      <Toaster />
    </>
  );
}
