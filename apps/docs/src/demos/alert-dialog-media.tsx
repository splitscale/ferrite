'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from '@splitscale/ferrite';
import { TriangleAlert } from 'lucide-react';

export function AlertDialogMediaExample() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button intent="warning" />}>Roll back</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia intent="warning">
            <TriangleAlert />
          </AlertDialogMedia>
          <AlertDialogTitle>Roll back api-gateway?</AlertDialogTitle>
          <AlertDialogDescription>
            Production returns to v2.13.4 and in-flight requests are drained.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep v2.14.0</AlertDialogCancel>
          <AlertDialogAction intent="warning">Roll back</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
