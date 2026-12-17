"use client";

import { Droplets, Hospital, MousePointer2, PenTool, Radio, TreePine, Wind, X, Zap, type LucideIcon } from "lucide-react";
import { useState } from "react";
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
  type MapCoordinates,
  type MapLinePaint,
} from "@splitscale/ferrite-map";
import { WorkspaceMap } from "@/components/shared/workspace";
import { GRID_VIEW, GUST_BANDS, RISK_TIERS, SUBSTATIONS } from "@/lib/constants/grid-storm-response";
import { isUrgent, type getGustZones } from "@/lib/helpers/grid-storm-response";
import type { AssessedFeeder, CriticalFacility, GridLayer, GridLink } from "@/lib/types/grid-storm-response";

const FACILITY_ICONS: Readonly<Record<CriticalFacility["kind"], LucideIcon>> = {
  Hospital,
  "Water plant": Droplets,
  "Emergency operations": Radio,
};
const FEEDER_PAINT: MapLinePaint = {
  "line-color": colorBy({
    property: "tier",
    colors: { high: RISK_TIERS.high.color, elevated: RISK_TIERS.elevated.color },
    fallback: RISK_TIERS.normal.color,
  }),
};
const GUST_COLOR = colorBy({
  property: "id",
  colors: { severe: "var(--frte-intent-danger)" },
  fallback: "var(--frte-intent-warning)",
});
const CARD_LIMIT = 2;
const CARD_OFFSETS: [number, number][] = [[0, -28], [0, 28]];
const SEVERE_BAND = GUST_BANDS[1].id;

export type StormMapProps = {
  feeders: readonly AssessedFeeder[];
  selected: readonly AssessedFeeder[];
  clearedSpanIds: ReadonlySet<string>;
  gustZones: ReturnType<typeof getGustZones>;
  layers: ReadonlySet<GridLayer>;
  links: ReadonlySet<GridLink>;
  onToggleFeeder: (id: string) => void;
  onSelectInside: (ring: readonly MapCoordinates[]) => void;
  onClear: () => void;
};

export function StormMap({ feeders, selected, clearedSpanIds, gustZones, layers, links, onToggleFeeder, onSelectInside, onClear }: StormMapProps) {
  const [isDrawing, setIsDrawing] = useState(false);
  const severe = gustZones.find(({ id }) => id === SEVERE_BAND);
  const finishDrawing = (ring: MapCoordinates[]) => {
    onSelectInside(ring);
    setIsDrawing(false);
  };

  return (
    <WorkspaceMap>
      <Map {...GRID_VIEW}>
        {layers.has("storm") ? <MapZones data={gustZones} color={GUST_COLOR} interactive={false} beforeId="lines-feeders-hit" /> : null}
        {layers.has("feeders") ? (
          <MapLines<AssessedFeeder>
            id="feeders"
            data={feeders}
            paint={FEEDER_PAINT}
            selectedIds={selected.map(({ id }) => id)}
            interactive={!isDrawing}
            onClick={({ datum }) => onToggleFeeder(datum.id)}
          />
        ) : null}
        {layers.has("substations")
          ? SUBSTATIONS.map(({ id, name, capacityMva, longitude, latitude }) => (
              <MapMarker key={id} longitude={longitude} latitude={latitude}>
                <MarkerContent className="cursor-default">
                  <MapPin size="sm">
                    <Zap />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>
                  {name} substation, {capacityMva} MVA
                </MarkerTooltip>
              </MapMarker>
            ))
          : null}
        {selected.flatMap(({ spans }) =>
          (links.has("spans") ? spans : []).map((span) => {
            const isCleared = clearedSpanIds.has(span.id);
            return (
              <MapMarker key={span.id} longitude={span.longitude} latitude={span.latitude}>
                <MarkerContent className="cursor-default">
                  <MapPin size="sm" intent={isCleared ? "success" : isUrgent(span) ? "danger" : "warning"}>
                    <TreePine />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>
                  <p className="font-medium">
                    {span.id}, {span.species}
                  </p>
                  <p className="text-fg-muted">
                    {isCleared ? "Crew assigned" : `${span.clearanceM.toFixed(1)} m clearance, grows ${span.growthMPerYear.toFixed(1)} m a year`}
                  </p>
                </MarkerTooltip>
              </MapMarker>
            );
          }),
        )}
        {selected.flatMap(({ facilities }) =>
          (links.has("facilities") ? facilities : []).map(({ name, kind, longitude, latitude }) => {
            const Icon = FACILITY_ICONS[kind];
            return (
              <MapMarker key={name} longitude={longitude} latitude={latitude} offset={[14, -14]}>
                <MarkerContent className="cursor-default">
                  <MapPin size="sm" intent="primary">
                    <Icon />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>
                  {name}, {kind.toLowerCase()}
                </MarkerTooltip>
              </MapMarker>
            );
          }),
        )}
        {selected.slice(0, CARD_LIMIT).map(({ id, tier, score, customers, peakGustKmh, coordinates }, index) => {
          const [longitude, latitude] = coordinates.at(-1) ?? GRID_VIEW.center;
          return (
            <MapObjectCard key={id} longitude={longitude} latitude={latitude} offset={CARD_OFFSETS[index]}>
              <MapObjectCardHeader count={score}>{id}</MapObjectCardHeader>
              <MapObjectCardContent>
                <MapPropertyList>
                  <MapProperty label="Risk">{RISK_TIERS[tier].label}</MapProperty>
                  <MapProperty label="Customers">{customers.toLocaleString("en-US")}</MapProperty>
                  <MapProperty label="Peak gust" unit="km/h">
                    {Math.round(peakGustKmh)}
                  </MapProperty>
                </MapPropertyList>
              </MapObjectCardContent>
            </MapObjectCard>
          );
        })}
        {isDrawing ? <MapDraw onComplete={finishDrawing} onCancel={() => setIsDrawing(false)} /> : null}
        <MapControls />
        <MapScale />
      </Map>
      <MapToolbar aria-label="Map tools">
        <MapToolbarButton pressed={!isDrawing} onClick={() => setIsDrawing(false)}>
          <MousePointer2 />
          Select
        </MapToolbarButton>
        <MapToolbarButton pressed={isDrawing} onClick={() => setIsDrawing(true)}>
          <PenTool />
          Draw area
        </MapToolbarButton>
        <MapToolbarButton disabled={!severe} onClick={() => severe && onSelectInside(severe.coordinates)}>
          <Wind />
          Severe band
        </MapToolbarButton>
        <MapToolbarSeparator />
        <MapToolbarButton disabled={selected.length === 0} onClick={onClear}>
          <X />
          Clear
        </MapToolbarButton>
      </MapToolbar>
      {isDrawing ? (
        <p className="absolute top-12 left-1/2 z-10 w-max -translate-x-1/2 rounded-sm bg-surface-raised px-2 py-1 text-body-sm">
          Click to add corners. Double-click or press Enter to finish.
        </p>
      ) : null}
    </WorkspaceMap>
  );
}
