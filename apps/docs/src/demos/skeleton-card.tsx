'use client';

import { Skeleton } from '@splitscale/ferrite';

export function SkeletonCard() {
  return (
    <div className="flex w-72 flex-col gap-2">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  );
}
