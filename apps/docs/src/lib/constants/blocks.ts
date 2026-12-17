export const BLOCK_CATEGORIES = ['Analytics', 'Visualization', 'Logistics', 'Places'] as const;

export const BLOCKS = [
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
