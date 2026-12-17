export const CHOROPLETH_VIEW = { center: [12, 28] as [number, number], zoom: 1.4, minZoom: 1, maxZoom: 4 };

export const VISITORS_BY_COUNTRY: Readonly<Record<string, number>> = {
  "United States": 100,
  Canada: 70,
  Brazil: 65,
  "United Kingdom": 95,
  Germany: 80,
  France: 55,
  India: 90,
  China: 45,
  Japan: 35,
  Australia: 25,
  "South Africa": 20,
  Egypt: 15,
};

export const CHOROPLETH_RAMP = [
  "color-mix(in oklab, var(--frte-intent-primary) 30%, var(--frte-surface))",
  "color-mix(in oklab, var(--frte-intent-primary) 55%, var(--frte-surface))",
  "color-mix(in oklab, var(--frte-intent-primary) 78%, var(--frte-surface))",
  "var(--frte-intent-primary)",
] as const;
