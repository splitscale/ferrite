"use client";

import type * as GeoJSON from "geojson";
import { useId, useMemo } from "react";
import { colorBy, useMapLayer, useMapSource, type MapLayer } from "@splitscale/ferrite-map";
import { getSpanState } from "@/lib/helpers/grid-storm-response";
import type { TreeSpan } from "@/lib/types/grid-storm-response";

const SPAN_COLORS = { open: "var(--frte-intent-danger)", planned: "var(--frte-intent-primary)" };
const SPAN_RADIUS: ["interpolate", ["linear"], ["zoom"], number, number, number, number] = ["interpolate", ["linear"], ["zoom"], 9, 1.5, 14, 5];

export type GridSpansProps = { spans: readonly TreeSpan[]; trimmed: ReadonlySet<string>; planned: ReadonlySet<string> };

export function GridSpans({ spans, trimmed, planned }: GridSpansProps) {
  const id = useId();
  const sourceId = `spans-${id}`;
  const data = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: spans.map((span) => ({
        type: "Feature",
        properties: { id: span.id, state: getSpanState({ span, trimmed, planned }) },
        geometry: { type: "Point", coordinates: [span.longitude, span.latitude] },
      })),
    }),
    [spans, trimmed, planned],
  );
  const layer = useMemo<MapLayer>(
    () => ({
      id: `${sourceId}-points`,
      type: "circle",
      source: sourceId,
      paint: {
        "circle-radius": SPAN_RADIUS,
        "circle-color": colorBy({ property: "state", colors: SPAN_COLORS, fallback: "var(--frte-text-muted)" }),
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
