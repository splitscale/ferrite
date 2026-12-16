'use client';

import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTrigger,
} from '@splitscale/ferrite';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

export function PopoverSides() {
  return (
    <>
      {SIDES.map((side) => (
        <Popover key={side}>
          <PopoverTrigger render={<Button />}>{side}</PopoverTrigger>
          <PopoverContent side={side}>
            <PopoverDescription>Node pool autoscaled to 12 machines.</PopoverDescription>
          </PopoverContent>
        </Popover>
      ))}
    </>
  );
}
