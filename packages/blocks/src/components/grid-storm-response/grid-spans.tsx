"use client";

import type * as GeoJSON from "geojson";
import { useId, useMemo } from "react";
import { useMapLayer, useMapSource, type MapLayer } from "@splitscale/ferrite-map";
import type { TreeSpan } from "@/lib/types/grid-storm-response";

const SPAN_RADIUS: ["interpolate", ["linear"], ["zoom"], number, number, number, number] = ["interpolate", ["linear"], ["zoom"], 9, 1.5, 14, 5];

export function GridSpans({ spans, trimmed }: { spans: readonly TreeSpan[]; trimmed: ReadonlySet<string> }) {
  const id = useId();
  const sourceId = `spans-${id}`;
  const data = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: spans.map((span) => ({
        type: "Feature",
        properties: { id: span.id, open: span.clearanceM < span.thresholdM && !trimmed.has(span.id) },
        geometry: { type: "Point", coordinates: [span.longitude, span.latitude] },
      })),
    }),
    [spans, trimmed],
  );
  const layer = useMemo<MapLayer>(
    () => ({
      id: `${sourceId}-points`,
      type: "circle",
      source: sourceId,
      paint: {
        "circle-radius": SPAN_RADIUS,
        "circle-color": ["case", ["get", "open"], "var(--frte-intent-danger)", "var(--frte-text-muted)"],
        "circle-stroke-width": 1,
        "circle-stroke-color": "var(--frte-surface-raised)",
      },
    }),
    [sourceId],
  );
  const isReady = useMapSource({ id: sourceId, data });
  useMapLayer({ layer, isReady });
  return null;
}
