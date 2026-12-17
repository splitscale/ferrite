"use client";

import { MousePointer2, PenTool, Waypoints, X, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Map,
  MapControls,
  MapDraw,
  MapLines,
  MapMarker,
  MapObjectCard,
  MapObjectCardContent,
  MapObjectCardHeader,
  MapPin,
  MapProperty,
  MapPropertyList,
  MapScale,
  MapToolbar,
  MapToolbarButton,
  MapToolbarSeparator,
  MapZones,
  MarkerContent,
  MarkerTooltip,
  colorBy,
  rampBy,
  type MapCoordinates,
  type MapFillPaint,
  type MapLinePaint,
} from "@splitscale/ferrite-map";
import { GRID_VIEW, GUST_RAMP, RISK_TIERS } from "@/lib/constants/grid-storm-response";
import { SPANS, SUBSTATIONS, needsWork } from "@/lib/helpers/grid-storm-response";
import { GridSpans } from "@/components/grid-storm-response/grid-spans";
import type { AssessedLine, GridLayer, GustCell } from "@/lib/types/grid-storm-response";

const LINE_PAINT: MapLinePaint = {
  "line-color": colorBy({ property: "tier", colors: { high: RISK_TIERS.high.color, elevated: RISK_TIERS.elevated.color }, fallback: RISK_TIERS.normal.color }),
  "line-width": ["case", ["==", ["get", "tier"], "normal"], 1.5, 3],
};
const GUST_FILL: MapFillPaint = { "fill-color": rampBy({ property: "gustKmh", stops: GUST_RAMP }), "fill-opacity": 1 };
const GUST_EDGE: MapLinePaint = { "line-opacity": 0 };
const CARD_OFFSET: [number, number] = [0, -24];

export type GridMapProps = {
  lines: readonly AssessedLine[];
  selected: readonly AssessedLine[];
  trimmed: ReadonlySet<string>;
  planned: ReadonlySet<string>;
  gustCells: readonly GustCell[];
  layers: ReadonlySet<GridLayer>;
  onToggleLine: (id: string) => void;
  onSelectInside: (ring: readonly MapCoordinates[]) => void;
  onSelectMany: (ids: string[]) => void;
  onClear: () => void;
};

export function GridMap({ lines, selected, trimmed, planned, gustCells, layers, onToggleLine, onSelectInside, onSelectMany, onClear }: GridMapProps) {
  const [isDrawing, setIsDrawing] = useState(false);
  const spans = useMemo(() => SPANS.filter((span) => lines.some(({ id }) => id === span.lineId)), [lines]);
  const [single] = selected.length === 1 ? selected : [];
  const middle = single?.coordinates[Math.floor(single.coordinates.length / 2)];
  const connected = new Set(selected.flatMap(({ substationIds }) => substationIds));
  const searchAround = () => onSelectMany(lines.filter(({ substationIds }) => substationIds.some((id) => connected.has(id))).map(({ id }) => id));

  return (
    <>
      <Map {...GRID_VIEW}>
        {layers.has("gusts") ? <MapZones data={gustCells} fillPaint={GUST_FILL} linePaint={GUST_EDGE} interactive={false} beforeId="lines-grid-hit" /> : null}
        {layers.has("lines") ? (
          <MapLines<AssessedLine>
            id="grid"
            data={lines}
            paint={LINE_PAINT}
            selectedIds={selected.map(({ id }) => id)}
            interactive={!isDrawing}
            onClick={({ datum }) => onToggleLine(datum.id)}
          />
        ) : null}
        {layers.has("spans") ? <GridSpans spans={spans} trimmed={trimmed} planned={planned} /> : null}
        {layers.has("substations")
          ? SUBSTATIONS.map(({ id, kv, customers, longitude, latitude }) => (
              <MapMarker key={id} longitude={longitude} latitude={latitude}>
                <MarkerContent className="cursor-default">
                  <MapPin size="sm" intent={connected.has(id) ? "primary" : "none"} className="rounded-full">
                    <Zap />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>
                  {id}, {kv} kV, {customers.toLocaleString("en-US")} customers
                </MarkerTooltip>
              </MapMarker>
            ))
          : null}
        {single && middle ? (
          <MapObjectCard longitude={middle[0]} latitude={middle[1]} offset={CARD_OFFSET}>
            <MapObjectCardHeader icon={<Zap />} count={single.score}>
              {single.id}
            </MapObjectCardHeader>
            <MapObjectCardContent>
              <MapPropertyList>
                <MapProperty label="Voltage" unit="kV">
                  {single.kv}
                </MapProperty>
                <MapProperty label="Peak gust" unit="km/h">
                  {Math.round(single.peakGustKmh)}
                </MapProperty>
                <MapProperty label="Spans to trim">{single.spans.filter((span) => needsWork(span) && !trimmed.has(span.id)).length}</MapProperty>
              </MapPropertyList>
            </MapObjectCardContent>
          </MapObjectCard>
        ) : null}
        {isDrawing ? (
          <MapDraw
            onComplete={(ring) => {
              onSelectInside(ring);
              setIsDrawing(false);
            }}
            onCancel={() => setIsDrawing(false)}
          />
        ) : null}
        <MapControls position="bottom-left" className="bottom-8" />
        <MapScale className="left-12" />
      </Map>
      <MapToolbar aria-label="Map tools">
        <MapToolbarButton pressed={!isDrawing} onClick={() => setIsDrawing(false)}>
          <MousePointer2 />
          Select
        </MapToolbarButton>
        <MapToolbarButton disabled={selected.length === 0} onClick={searchAround}>
          <Waypoints />
          Search Around
        </MapToolbarButton>
        <MapToolbarButton pressed={isDrawing} onClick={() => setIsDrawing(true)}>
          <PenTool />
          Draw
        </MapToolbarButton>
        <MapToolbarSeparator />
        <MapToolbarButton disabled={selected.length === 0} onClick={onClear}>
          <X />
          Clear
        </MapToolbarButton>
      </MapToolbar>
    </>
  );
}
