"use client";

import { ChevronsUpDown } from 'lucide-react';

import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from '@splitscale/ferrite';

export function CollapsibleBasic() {
  return (
    <Collapsible className="w-80">
      <CollapsibleTrigger render={<Button variant="outline" />}>
        Pipeline stages
        <ChevronsUpDown />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="py-2 text-body-sm">
          <li>extract</li>
          <li>transform</li>
          <li>load</li>
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
