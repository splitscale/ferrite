'use client';

import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@splitscale/ferrite';

const SIZES = ['sm', 'default', 'lg'] as const;

export function DialogSizes() {
  return (
    <>
      {SIZES.map((size) => (
        <Dialog key={size}>
          <DialogTrigger render={<Button />}>{size}</DialogTrigger>
          <DialogContent size={size}>
            <DialogHeader>
              <DialogTitle>Dataset inspector ({size})</DialogTitle>
            </DialogHeader>
            <div className="p-3 text-body">events_2026_q3: 48.2M rows, 14 columns.</div>
          </DialogContent>
        </Dialog>
      ))}
    </>
  );
}
