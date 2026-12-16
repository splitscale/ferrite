"use client";

import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from '@splitscale/ferrite';
import { ChevronsUpDown } from 'lucide-react';

export function CollapsibleOpen() {
  return (
    <Collapsible defaultOpen className="w-80">
      <CollapsibleTrigger render={<Button variant="outline" />}>
        Recent deployments
        <ChevronsUpDown />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="py-2 text-body-sm">
          <li>api-gateway v2.14.0</li>
          <li>worker-pool v1.9.3</li>
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
