'use client';

import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@splitscale/ferrite';

export function TooltipDefault() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button />}>Re-index</TooltipTrigger>
        <TooltipContent>Rebuild the search index for events_2026_q3</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
