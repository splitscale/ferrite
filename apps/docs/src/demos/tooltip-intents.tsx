'use client';

import {
  Button,
  INTENTS,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@splitscale/ferrite';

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
