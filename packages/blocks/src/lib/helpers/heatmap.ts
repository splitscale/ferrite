import type { MapLayer } from "@splitscale/ferrite-map";
import { HEATMAP_RAMP, POINTS_FROM_ZOOM } from "@/lib/constants/heatmap";

const LAST_HEAT_ZOOM = 6;

export function getHeatLayer(source: string): MapLayer {
  return {
    id: `${source}-heat`,
    type: "heatmap",
    source,
    maxzoom: LAST_HEAT_ZOOM,
    paint: {
      "heatmap-weight": ["interpolate", ["linear"], ["get", "mag"], 0, 0, 6, 0.8],
      "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, 0.55, LAST_HEAT_ZOOM, 1.25],
      "heatmap-color": [
        "interpolate",
        ["linear"],
        ["heatmap-density"],
        0,
        "transparent",
        0.15,
        HEATMAP_RAMP[0],
        0.35,
        HEATMAP_RAMP[1],
        0.55,
        HEATMAP_RAMP[2],
        0.75,
        HEATMAP_RAMP[3],
        1,
        HEATMAP_RAMP[4],
      ],
      "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 0, 8, LAST_HEAT_ZOOM, 34],
      "heatmap-opacity": ["interpolate", ["linear"], ["zoom"], POINTS_FROM_ZOOM, 0.85, LAST_HEAT_ZOOM, 0.1],
    },
  };
}

export function getPointLayer(source: string): MapLayer {
  return {
    id: `${source}-points`,
    type: "circle",
    source,
    minzoom: POINTS_FROM_ZOOM,
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["get", "mag"], 1, 3, 6, 10],
      "circle-color": ["interpolate", ["linear"], ["get", "mag"], 1, HEATMAP_RAMP[2], 4, HEATMAP_RAMP[3], 6, HEATMAP_RAMP[4]],
      "circle-stroke-width": 1,
      "circle-stroke-color": "var(--frte-surface-raised)",
      "circle-opacity": ["interpolate", ["linear"], ["zoom"], POINTS_FROM_ZOOM, 0, LAST_HEAT_ZOOM, 0.8],
      "circle-stroke-opacity": ["interpolate", ["linear"], ["zoom"], POINTS_FROM_ZOOM, 0, LAST_HEAT_ZOOM, 1],
    },
  };
}
