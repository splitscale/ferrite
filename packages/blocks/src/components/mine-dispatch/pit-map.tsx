"use client";

import { Construction, Factory, Truck } from "lucide-react";
import { useMemo } from "react";
import {
  Map,
  MapControls,
  MapLines,
  MapMarker,
  MapObjectCard,
  MapObjectCardContent,
  MapObjectCardHeader,
  MapPin,
  MapProperty,
  MapPropertyList,
  MapScale,
  MapZones,
  MarkerContent,
  MarkerLabel,
  MarkerTooltip,
  colorBy,
  getCircle,
  type MapFillPaint,
  type MapLinePaint,
} from "@splitscale/ferrite-map";
import { WorkspaceMap } from "@/components/shared/workspace";
import { BLAST, CRUSHER, MAX_MATCH_FACTOR, MINE_VIEW, SHOVELS, TRUCK_STATE_INTENT, WASTE_DUMP } from "@/lib/constants/mine-dispatch";
import { BENCH_SHAPES, isInBlastZone } from "@/lib/helpers/mine-dispatch";
import type { MineLayer, Shovel, ShovelPerformance, TruckPosition } from "@/lib/types/mine-dispatch";

const GROUND = [...BENCH_SHAPES, { id: "dump", coordinates: WASTE_DUMP }];
const ROADS = SHOVELS.map(({ id, road }) => ({ id, coordinates: road }));
const BLAST_ZONES = [
  { id: "people", coordinates: getCircle({ center: BLAST.center, radiusKm: BLAST.personnelRadiusKm }) },
  { id: "equipment", coordinates: getCircle({ center: BLAST.center, radiusKm: BLAST.equipmentRadiusKm }) },
];
const BLAST_COLOR = colorBy({ property: "id", colors: { equipment: "var(--frte-intent-danger)" }, fallback: "var(--frte-intent-warning)" });
const GROUND_FILL: MapFillPaint = { "fill-opacity": 0.18 };
const ARMED_FILL: MapFillPaint = { "fill-opacity": 0.4 };
const ROAD_PAINT: MapLinePaint = { "line-color": "var(--frte-text-muted)", "line-width": 6, "line-opacity": 0.5 };

export type PitMapProps = {
  positions: readonly TruckPosition[];
  performances: readonly (ShovelPerformance & { shovel: Shovel })[];
  selected: TruckPosition;
  isArmed: boolean;
  layers: ReadonlySet<MineLayer>;
  onSelectTruck: (id: string) => void;
};

export function PitMap({ positions, performances, selected, isArmed, layers, onSelectTruck }: PitMapProps) {
  const inside = useMemo(() => positions.filter(isInBlastZone).length, [positions]);

  return (
    <WorkspaceMap>
      <Map {...MINE_VIEW} maxZoom={17}>
        {layers.has("pit") ? (
          <MapZones data={GROUND} color="var(--frte-text-muted)" fillPaint={GROUND_FILL} interactive={false} beforeId="lines-roads-hit" />
        ) : null}
        {layers.has("roads") ? <MapLines id="roads" data={ROADS} paint={ROAD_PAINT} interactive={false} /> : null}
        {layers.has("blast") ? <MapZones data={BLAST_ZONES} color={BLAST_COLOR} fillPaint={isArmed ? ARMED_FILL : undefined} interactive={false} /> : null}
        <MapMarker longitude={CRUSHER.longitude} latitude={CRUSHER.latitude} offset={[28, 0]}>
          <MarkerContent className="cursor-default">
            <MapPin>
              <Factory />
            </MapPin>
            <MarkerLabel position="bottom">{CRUSHER.name}</MarkerLabel>
          </MarkerContent>
        </MapMarker>
        {performances.map(({ shovel, matchFactor, queueMinutes }) => (
          <MapMarker key={shovel.id} longitude={shovel.longitude} latitude={shovel.latitude} offset={[0, 28]}>
            <MarkerContent className="cursor-default">
              <MapPin intent={matchFactor > MAX_MATCH_FACTOR ? "danger" : "success"}>
                <Construction />
              </MapPin>
              <MarkerLabel position="bottom">{shovel.name}</MarkerLabel>
            </MarkerContent>
            <MarkerTooltip>
              Match factor {matchFactor.toFixed(2)}, {queueMinutes.toFixed(1)} min queue each cycle
            </MarkerTooltip>
          </MapMarker>
        ))}
        {layers.has("trucks")
          ? positions.map((truck) => (
              <MapMarker key={truck.id} longitude={truck.longitude} latitude={truck.latitude} onClick={() => onSelectTruck(truck.id)}>
                <MarkerContent>
                  <MapPin size="sm" intent={TRUCK_STATE_INTENT[truck.state]} selected={truck.id === selected.id}>
                    <Truck />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>
                  {truck.id}, {truck.state.toLowerCase()}
                </MarkerTooltip>
              </MapMarker>
            ))
          : null}
        {layers.has("trucks") ? (
          <MapObjectCard longitude={selected.longitude} latitude={selected.latitude} offset={[0, -32]}>
            <MapObjectCardHeader icon={<Truck />}>{selected.id}</MapObjectCardHeader>
            <MapObjectCardContent>
              <MapPropertyList>
                <MapProperty label="State">{selected.state}</MapProperty>
                <MapProperty label="Payload" unit="t">
                  {selected.payloadTonnes}
                </MapProperty>
                <MapProperty label="Speed" unit="km/h">
                  {selected.speedKmh}
                </MapProperty>
              </MapPropertyList>
            </MapObjectCardContent>
          </MapObjectCard>
        ) : null}
        <MapControls />
        <MapScale />
      </Map>
      {layers.has("blast") ? (
        <p className="absolute top-2 left-2 z-10 rounded-sm border border-border-strong bg-surface-raised px-2 py-1 text-body-sm">
          {inside === 0 ? "Blast zone clear of trucks" : `${inside} ${inside === 1 ? "truck" : "trucks"} in the blast zone`}
        </p>
      ) : null}
    </WorkspaceMap>
  );
}
