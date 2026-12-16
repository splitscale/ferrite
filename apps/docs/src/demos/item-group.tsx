'use client';

import { Item, ItemContent, ItemGroup, ItemSeparator, ItemTitle } from '@splitscale/ferrite';

export function ItemGroupList() {
  return (
    <ItemGroup className="w-96">
      <Item size="sm">
        <ItemContent><ItemTitle>nightly-backup</ItemTitle></ItemContent>
      </Item>
      <ItemSeparator />
      <Item size="sm">
        <ItemContent><ItemTitle>schema-migrate</ItemTitle></ItemContent>
      </Item>
    </ItemGroup>
  );
}
