'use client';

import { Alert, AlertTitle } from '@splitscale/ferrite';

export function AlertTitleOnly() {
  return (
    <Alert intent="success" className="w-96">
      <AlertTitle>Deployment api-gateway v2.14.0 completed.</AlertTitle>
    </Alert>
  );
}
