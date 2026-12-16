'use client';

import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@splitscale/ferrite';

export function SheetDefault() {
  return (
    <Sheet>
      <SheetTrigger render={<Button />}>Machine details</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>build-runner-07</SheetTitle>
          <SheetDescription>16 vCPU, 64 GB RAM, region eu-central-1.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 p-3 text-body">Uptime 42 days. Last deployment: api-gateway v2.14.0.</div>
        <SheetFooter>
          <Button intent="primary">Restart</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
