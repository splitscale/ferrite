'use client';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@splitscale/ferrite';

export function DialogDefault() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Edit pipeline</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit pipeline</DialogTitle>
          <DialogDescription>Changes apply to the next scheduled run of nightly-etl.</DialogDescription>
        </DialogHeader>
        <div className="p-3 text-body">Schedule: 02:00 UTC, retries: 3, target: warehouse-prod.</div>
        <DialogFooter>
          <Button variant="ghost">Cancel</Button>
          <Button intent="primary">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
