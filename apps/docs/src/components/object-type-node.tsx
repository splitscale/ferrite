'use client';

import {
  FlowHandle,
  FlowNode,
  FlowNodeHeader,
  FlowNodeHeading,
  FlowNodeIcon,
  FlowNodeRow,
  FlowNodeRows,
  FlowNodeTitle,
} from '@splitscale/ferrite-flow';
import type { NodeProps } from '@xyflow/react';
import { Building2 } from 'lucide-react';
import { use } from 'react';
import { TONE_TILE } from '@/lib/constants/ontology-sample';
import { ShowPropertiesContext } from '@/lib/contexts/show-properties';
import type { ObjectNode } from '@/lib/types/ontology-sample';

export function ObjectTypeNode({ data, selected }: NodeProps<ObjectNode>) {
  const showProperties = use(ShowPropertiesContext);
  return (
    <FlowNode selected={selected} className="w-44">
      <FlowNodeHeader>
        <FlowHandle type="target" side="left" />
        <FlowNodeIcon className={TONE_TILE[data.tone]}>
          <Building2 />
        </FlowNodeIcon>
        <FlowNodeHeading>
          <FlowNodeTitle>{data.label}</FlowNodeTitle>
        </FlowNodeHeading>
        <FlowHandle type="source" side="right" />
      </FlowNodeHeader>
      {showProperties ? (
        <FlowNodeRows>
          {data.properties.map((property) => (
            <FlowNodeRow key={property} className="font-mono text-2xs text-fg-muted">
              {property}
            </FlowNodeRow>
          ))}
        </FlowNodeRows>
      ) : null}
    </FlowNode>
  );
}
