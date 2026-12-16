'use client';

import { TriggerNode, type TriggerNodeType } from '@splitscale/ferrite-blocks';
import { CalendarClock } from 'lucide-react';
import { FlowDemo } from '@/components/flow-demo';

const NODE_TYPES = { trigger: TriggerNode };

const NODES: TriggerNodeType[] = [
  {
    id: 'schedule',
    type: 'trigger',
    position: { x: 0, y: 0 },
    data: { label: 'Nightly close', description: 'Every day at 02:00', icon: CalendarClock, lastRun: '8 h ago' },
  },
  {
    id: 'webhook',
    type: 'trigger',
    position: { x: 304, y: 0 },
    data: { label: 'Order webhook', description: 'POST /hooks/orders', isActive: false, lastRun: 'Never' },
  },
];

export function FlowTriggerNode() {
  return <FlowDemo className="h-56" defaultNodes={NODES} nodeTypes={NODE_TYPES} />;
}
