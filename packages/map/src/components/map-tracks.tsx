"use client";

import type { CircleLayerSpecification, LineLayerSpecification } from "maplibre-gl";
import { useId, useMemo } from "react";
import { useMapLayer } from "@/hooks/use-map-layer";
import { useMapSource } from "@/hooks/use-map-source";
import {
  ROUND_LINE_LAYOUT,
  ROUTE_WIDTH_PX,
  TRACK_DIMMED_OPACITY,
  TRACK_VERTEX_RADIUS_PX,
  TRACK_VERTEX_STROKE_PX,
} from "@/lib/constants/map";
import { toTrackCollection } from "@/lib/helpers/map-operations";
import { isSelected, rampBy } from "@/lib/helpers/map-paint";
import type { MapRampStop, MapTrackDatum } from "@/lib/types/map-operations";

export type MapTracksProps = {
  data: readonly MapTrackDatum[];
  ramp: readonly MapRampStop[];
  id?: string;
  until?: number;
  focusId?: string | number | null;
  width?: number;
  showVertices?: boolean;
  beforeId?: string;
};

export function MapTracks({
  data,
  ramp,
  id: givenId,
  until = Infinity,
  focusId = null,
  width = ROUTE_WIDTH_PX,
  showVertices = true,
  beforeId,
}: MapTracksProps) {
  const autoId = useId();
  const id = givenId ?? autoId;
  const sourceId = `tracks-source-${id}`;
  const collection = useMemo(() => toTrackCollection({ tracks: data, until }), [data, until]);
  const color = useMemo(() => rampBy({ property: "value", stops: ramp }), [ramp]);
  const opacity = useMemo<NonNullable<LineLayerSpecification["paint"]>["line-opacity"]>(
    () => (focusId === null ? 1 : ["case", isSelected([focusId]), 1, TRACK_DIMMED_OPACITY]),
    [focusId],
  );
  const lineLayer = useMemo<LineLayerSpecification>(
    () => ({
      id: `tracks-line-${id}`,
      type: "line",
      source: sourceId,
      filter: ["==", ["geometry-type"], "LineString"],
      layout: ROUND_LINE_LAYOUT,
      paint: { "line-color": color, "line-width": width, "line-opacity": opacity },
    }),
    [id, sourceId, color, width, opacity],
  );
  const vertexLayer = useMemo<CircleLayerSpecification>(
    () => ({
      id: `tracks-vertex-${id}`,
      type: "circle",
      source: sourceId,
      filter: ["==", ["geometry-type"], "Point"],
      paint: {
        "circle-color": color,
        "circle-radius": TRACK_VERTEX_RADIUS_PX,
        "circle-stroke-width": TRACK_VERTEX_STROKE_PX,
        "circle-stroke-color": "var(--frte-text)",
        "circle-opacity": opacity,
        "circle-stroke-opacity": opacity,
      },
    }),
    [id, sourceId, color, opacity],
  );

  const hasSource = useMapSource({ id: sourceId, data: collection });
  const hasLine = useMapLayer({ layer: lineLayer, isReady: hasSource, beforeId });
  useMapLayer({ layer: vertexLayer, isReady: hasLine && showVertices, beforeId });

  return null;
}
