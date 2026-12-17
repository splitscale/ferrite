'use client';

import type { ComponentType } from 'react';
import {
  AnalyticsCard,
  AnalyticsMap,
  Choropleth,
  CommunityGlobe,
  DeliveryTracker,
  Heatmap,
  LogisticsNetwork,
  RealtimeVisitors,
  StoreLocator,
  UptimeMonitor,
} from '@splitscale/ferrite-blocks';
import type { BlockName } from '@/lib/types/blocks';

const BLOCK_COMPONENTS: Record<BlockName, ComponentType> = {
  'analytics-card': AnalyticsCard,
  'analytics-map': AnalyticsMap,
  choropleth: Choropleth,
  'community-globe': CommunityGlobe,
  'delivery-tracker': DeliveryTracker,
  heatmap: Heatmap,
  'logistics-network': LogisticsNetwork,
  'realtime-visitors': RealtimeVisitors,
  'store-locator': StoreLocator,
  'uptime-monitor': UptimeMonitor,
};

export function BlockView({ name }: { name: BlockName }) {
  const BlockComponent = BLOCK_COMPONENTS[name];
  return (
    <div data-slot="block-view">
      <BlockComponent />
    </div>
  );
}
