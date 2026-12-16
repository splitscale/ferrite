'use client';

import { Item, ItemContent, ItemDescription, ItemTitle } from '@splitscale/ferrite';

const SIZES = ['default', 'sm'] as const;

export function ItemSizes() {
  return (
    <div className="flex w-96 flex-col gap-2">
      {SIZES.map((size) => (
        <Item key={size} variant="outline" size={size}>
          <ItemContent>
            <ItemTitle>analytics-cluster</ItemTitle>
            <ItemDescription>Size: {size}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  );
}
