'use client';

import { FlowEdge, type FlowEdgeStyle } from '@splitscale/ferrite-flow';
import type { Edge, EdgeProps } from '@xyflow/react';

export function FlowConnectionEdge({ data, ...props }: EdgeProps<Edge<FlowEdgeStyle>>) {
  return <FlowEdge {...props} {...data} />;
}
