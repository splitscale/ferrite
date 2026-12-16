'use client';

import { Button, Toaster, useToast } from '@splitscale/ferrite';

const MESSAGES = [
  { intent: 'success', title: 'Pipeline finished', description: 'nightly-etl completed in 12m 40s.' },
  { intent: 'warning', title: 'High memory', description: 'build-runner-07 is at 91% memory.' },
  { intent: 'danger', title: 'Run failed', description: 'Stage 3 of ingest-events exited with code 1.' },
] as const;

export function ToastIntents() {
  const { toast } = useToast();

  return (
    <>
      {MESSAGES.map((message) => (
        <Button key={message.intent} intent={message.intent} onClick={() => toast(message)}>
          {message.intent}
        </Button>
      ))}
      <Toaster position="bottom-right" />
    </>
  );
}
