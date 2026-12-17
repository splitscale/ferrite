'use client';

import { Map, type MapProps } from '@splitscale/ferrite-map';
import { cn } from '@splitscale/ferrite';

export function MapDemo({ className, children, ...props }: MapProps) {
  return (
    <div className={cn('h-96 w-full overflow-hidden rounded-sm border border-border', className)}>
      <Map scrollZoom={false} {...props}>
        {children}
      </Map>
    </div>
  );
}
