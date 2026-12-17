export const BLOCK_CATEGORIES = ['Control plane', 'Analytics', 'Visualization', 'Logistics', 'Places'] as const;

export const BLOCKS = [
  {
    name: 'grid-storm-response',
    title: 'Transmission storm readiness',
    description: 'Real transmission lines and tree cover east of Tampa under a forecast storm. Find the spans to trim before crews stand down.',
    category: 'Control plane',
  },
  {
    name: 'maritime-disruption',
    title: 'Maritime disruption',
    description: 'Orders held up by a canal delay, with each way to recover compared by arrival and cost.',
    category: 'Control plane',
  },
  {
    name: 'emergency-response',
    title: 'Emergency response',
    description: 'A spreading wildfire, the zones in its path, and the shelters and ambulances to clear them.',
    category: 'Control plane',
  },
  {
    name: 'telecom-dispatch',
    title: 'Telecom dispatch',
    description: 'A fiber cut, drive-time areas, and the technician with the right skill and parts.',
    category: 'Control plane',
  },
  {
    name: 'mine-dispatch',
    title: 'Mine dispatch',
    description: 'Haul trucks queuing at a shovel, and a blast zone that has to be clear.',
    category: 'Control plane',
  },
  {
    name: 'site-selection',
    title: 'Site selection',
    description: 'Candidate stores scored on H3 cells for sales, cannibalization and payback.',
    category: 'Control plane',
  },
  {
    name: 'analytics-map',
    title: 'Analytics map',
    description: 'Active users on a world map, with totals, devices and top pages.',
    category: 'Analytics',
  },
  {
    name: 'realtime-visitors',
    title: 'Realtime visitors',
    description: 'A turning globe of active visitors, ranked by country or source.',
    category: 'Analytics',
  },
  {
    name: 'uptime-monitor',
    title: 'Uptime monitor',
    description: 'Health, latency and uptime for each location in a network.',
    category: 'Analytics',
  },
  {
    name: 'analytics-card',
    title: 'Analytics card',
    description: 'One headline number above a small world map.',
    category: 'Analytics',
  },
  {
    name: 'choropleth',
    title: 'Choropleth',
    description: 'Countries shaded by a value, with a legend and details on hover.',
    category: 'Visualization',
  },
  {
    name: 'heatmap',
    title: 'Heatmap',
    description: 'Earthquake density on a globe. Zoom in to see each one.',
    category: 'Visualization',
  },
  {
    name: 'logistics-network',
    title: 'Logistics network',
    description: 'Hubs and routes, filtered by transport mode, status and region.',
    category: 'Logistics',
  },
  {
    name: 'delivery-tracker',
    title: 'Delivery tracker',
    description: 'A courier on their route, next to the order details.',
    category: 'Logistics',
  },
  {
    name: 'store-locator',
    title: 'Store locator',
    description: 'A searchable list of stores, linked to the map.',
    category: 'Places',
  },
  {
    name: 'community-globe',
    title: 'Community globe',
    description: 'Members around the world, grouped until you zoom in.',
    category: 'Places',
  },
] as const satisfies readonly {
  name: string;
  title: string;
  description: string;
  category: (typeof BLOCK_CATEGORIES)[number];
}[];
