'use client';

import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@splitscale/ferrite';

export function PopoverDefault() {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>Pipeline status</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>nightly-etl</PopoverTitle>
        <PopoverDescription>Last run succeeded in 12m 40s. Next run at 02:00 UTC.</PopoverDescription>
      </PopoverContent>
    </Popover>
  );
}
