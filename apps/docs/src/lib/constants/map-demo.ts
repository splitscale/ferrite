import type { MapCoordinates } from '@splitscale/ferrite-map';

export const WORLD_GEOJSON_URL =
  'https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson';

export const WORLD_VIEW = { center: [10, 25] as MapCoordinates, zoom: 0.8 };

export const CITY_VIEW = { center: [-73.98, 40.76] as MapCoordinates, zoom: 11.5 };

export const CITY_PLACES = [
  { name: 'Empire State Building', longitude: -73.9857, latitude: 40.7484 },
  { name: 'Central Park', longitude: -73.9654, latitude: 40.7829 },
  { name: 'Brooklyn Bridge', longitude: -73.9969, latitude: 40.7061 },
] as const;

export const FERRY_ROUTE: MapCoordinates[] = [
  [-74.0134, 40.7013],
  [-74.0196, 40.6934],
  [-74.0271, 40.6836],
  [-74.0374, 40.6689],
  [-74.0507, 40.6561],
  [-74.0638, 40.6476],
  [-74.0723, 40.6437],
];
