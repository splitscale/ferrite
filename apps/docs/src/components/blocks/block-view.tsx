'use client';

import type { ComponentType } from 'react';
import {
  AnalyticsCard,
  AnalyticsMap,
  Choropleth,
  CommunityGlobe,
  DeliveryTracker,
  EmergencyResponse,
  GridStormResponse,
  Heatmap,
  LogisticsNetwork,
  MaritimeDisruption,
  MineDispatch,
  RealtimeVisitors,
  SiteSelection,
  StoreLocator,
  TelecomDispatch,
  UptimeMonitor,
} from '@splitscale/ferrite-blocks';
import type { BlockName } from '@/lib/types/blocks';

const BLOCK_COMPONENTS: Record<BlockName, ComponentType> = {
  'analytics-card': AnalyticsCard,
  'analytics-map': AnalyticsMap,
  choropleth: Choropleth,
  'community-globe': CommunityGlobe,
  'delivery-tracker': DeliveryTracker,
  'emergency-response': EmergencyResponse,
  'grid-storm-response': GridStormResponse,
  heatmap: Heatmap,
  'logistics-network': LogisticsNetwork,
  'maritime-disruption': MaritimeDisruption,
  'mine-dispatch': MineDispatch,
  'realtime-visitors': RealtimeVisitors,
  'site-selection': SiteSelection,
  'store-locator': StoreLocator,
  'telecom-dispatch': TelecomDispatch,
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
