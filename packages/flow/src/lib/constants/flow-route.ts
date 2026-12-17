export const ROUTE_BUFFER_PX = 20;
export const ROUTE_ARROW_BUFFER_PX = 32;
export const ROUTE_MIN_SCALE = 0.5;
export const CORNER_RADIUS_PX = 10;

export const ROUTE_LEFT = 1;
export const ROUTE_TOP = 2;
export const ROUTE_RIGHT = 4;
export const ROUTE_BOTTOM = 8;

export const ROUTE_DIRECTION_MASK = 15;
export const ROUTE_SIDE_MASK = 480;
export const ROUTE_SIDE_SHIFT = 5;
export const ROUTE_CENTER_MASK = 512;
export const ROUTE_SOURCE_MASK = 1024;
export const ROUTE_TARGET_MASK = 2048;

export const ROUTE_PATTERN_INDEX: Readonly<Record<number, number>> = { 1: 1, 2: 2, 4: 4, 8: 3 };

export const ROUTE_VECTORS = [
  [-1, 0],
  [0, -1],
  [1, 0],
  [0, 1],
] as const;

export const ROUTE_PATTERNS = [
  [
    [513, 2308, 2081, 2562],
    [513, 1090, 514, 2184, 2114, 2561],
    [513, 1090, 514, 2564, 2184, 2562],
    [513, 2308, 2561, 1090, 514, 2568, 2308],
  ],
  [
    [514, 1057, 513, 2308, 2081, 2562],
    [514, 2184, 2114, 2561],
    [514, 2184, 2562, 1057, 513, 2564, 2184],
    [514, 1057, 513, 2568, 2308, 2561],
  ],
  [
    [1090, 514, 1057, 513, 2308, 2081, 2562],
    [2114, 2561],
    [1090, 2562, 1057, 513, 2564, 2184],
    [1090, 514, 1057, 513, 2308, 2561, 2568],
  ],
  [
    [2081, 2562],
    [1057, 513, 1090, 514, 2184, 2114, 2561],
    [1057, 513, 1090, 514, 2184, 2562, 2564],
    [1057, 2561, 1090, 514, 2568, 2308],
  ],
] as const;
