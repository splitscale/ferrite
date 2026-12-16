'use client';

import { Database } from 'lucide-react';

import { Button, Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@splitscale/ferrite';

const VARIANTS = ['default', 'outline', 'muted'] as const;

export function ItemVariants() {
  return (
    <div className="flex w-96 flex-col gap-2">
      {VARIANTS.map((variant) => (
        <Item key={variant} variant={variant}>
          <ItemMedia variant="icon"><Database /></ItemMedia>
          <ItemContent>
            <ItemTitle>warehouse-prod</ItemTitle>
            <ItemDescription>Variant: {variant}</ItemDescription>
          </ItemContent>
          <ItemActions><Button size="sm">Open</Button></ItemActions>
        </Item>
      ))}
    </div>
  );
}
