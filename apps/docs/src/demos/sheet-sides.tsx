'use client';

import {
  Button,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@splitscale/ferrite';

const SIDES = ['left', 'right', 'top', 'bottom'] as const;

export function SheetSides() {
  return (
    <>
      {SIDES.map((side) => (
        <Sheet key={side}>
          <SheetTrigger render={<Button />}>{side}</SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Run log ({side})</SheetTitle>
            </SheetHeader>
            <div className="p-3 text-body">Stage 3 of 5 completed in 4m 12s.</div>
          </SheetContent>
        </Sheet>
      ))}
    </>
  );
}
