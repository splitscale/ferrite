'use client';

import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@splitscale/ferrite';

const INTENTS = ['none', 'primary', 'success', 'warning', 'danger'] as const;

export function TooltipIntents() {
  return (
    <TooltipProvider>
      {INTENTS.map((intent) => (
        <Tooltip key={intent}>
          <TooltipTrigger render={<Button />}>{intent}</TooltipTrigger>
          <TooltipContent intent={intent} side="bottom">
            Latency p99: 240 ms
          </TooltipContent>
        </Tooltip>
      ))}
    </TooltipProvider>
  );
}
