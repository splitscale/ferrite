"use client";

import { Ship } from "lucide-react";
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
  MapTracks,
  MapZones,
  MarkerContent,
  MarkerDot,
  MarkerTooltip,
  rampBy,
  type MapCoordinates,
  type MapLinePaint,
  type MapRampStop,
} from "@splitscale/ferrite-map";
import { WorkspaceMap } from "@/components/shared/workspace";
import { CONGESTION_ZONES, SPEED_RAMP, VESSELS } from "@/lib/constants/maritime-disruption";
import { ZONE_SHAPES, getArrivalDay, getRemainingPath, getVesselState, getVoyage, getWaitIntent } from "@/lib/helpers/maritime-disruption";
import type { AssessedShipment, MaritimeLayer, RouteName } from "@/lib/types/maritime-disruption";

const VOYAGE_VIEW = { center: [48, 14] as MapCoordinates, zoom: 1.75 };
const WAIT_RAMP: MapRampStop[] = [
  [1, "var(--frte-intent-success)"],
  [2, "var(--frte-intent-warning)"],
  [5, "var(--frte-intent-danger)"],
];
const WAIT_COLOR = rampBy({ property: "waitDays", stops: WAIT_RAMP });
const PLANNED_PAINT: MapLinePaint = { "line-color": "var(--frte-text-muted)", "line-width": 1.5, "line-dasharray": [3, 2] };
const CAPE_PAINT: MapLinePaint = { "line-color": "var(--frte-intent-primary)", "line-width": 3, "line-dasharray": [2, 1] };

export type VoyageMapProps = {
  day: number;
  routes: Readonly<Record<string, RouteName>>;
  layers: ReadonlySet<MaritimeLayer>;
  selected: AssessedShipment;
  showCape: boolean;
  onSelectVessel: (vesselId: string) => void;
};

export function VoyageMap({ day, routes, layers, selected, showCape, onSelectVessel }: VoyageMapProps) {
  const { vessel: focus, route: focusRoute } = selected;
  const voyages = useMemo(
    () => VESSELS.map((vessel) => ({ id: vessel.id, points: getVoyage({ vessel, route: routes[vessel.id] ?? "suez" }) })),
    [routes],
  );
  const planned = useMemo(() => [{ id: "planned", coordinates: getRemainingPath({ vessel: focus, route: focusRoute }) }], [focus, focusRoute]);
  const cape = useMemo(() => [{ id: "cape", coordinates: getRemainingPath({ vessel: focus, route: "cape" }) }], [focus]);
  const focusState = getVesselState({ vessel: focus, route: focusRoute, day });

  return (
    <WorkspaceMap>
      <Map {...VOYAGE_VIEW}>
        {layers.has("congestion") ? <MapZones data={ZONE_SHAPES} color={WAIT_COLOR} interactive={false} beforeId="lines-planned-hit" /> : null}
        <MapLines id="planned" data={planned} paint={PLANNED_PAINT} interactive={false} />
        {showCape ? <MapLines id="cape" data={cape} paint={CAPE_PAINT} interactive={false} /> : null}
        {layers.has("tracks") ? <MapTracks data={voyages} ramp={SPEED_RAMP} until={day} focusId={focus.id} showVertices={false} /> : null}
        {layers.has("congestion")
          ? CONGESTION_ZONES.map(({ id, name, center, waitDays, vesselsWaiting }) => (
              <MapMarker key={id} longitude={center[0]} latitude={center[1]}>
                <MarkerContent className="cursor-default">
                  <MarkerDot intent={getWaitIntent(waitDays)} />
                </MarkerContent>
                <MarkerTooltip>
                  {name}, {waitDays} days wait, {vesselsWaiting} vessels waiting
                </MarkerTooltip>
              </MapMarker>
            ))
          : null}
        {layers.has("vessels")
          ? VESSELS.map((vessel) => {
              const { longitude, latitude, status } = getVesselState({ vessel, route: routes[vessel.id] ?? "suez", day });
              return (
                <MapMarker key={vessel.id} longitude={longitude} latitude={latitude} onClick={() => onSelectVessel(vessel.id)}>
                  <MarkerContent>
                    <MapPin size="sm" intent={status === "At anchor" ? "warning" : "primary"} selected={vessel.id === focus.id}>
                      <Ship />
                    </MapPin>
                  </MarkerContent>
                  <MarkerTooltip>
                    {vessel.name}, {status.toLowerCase()}
                  </MarkerTooltip>
                </MapMarker>
              );
            })
          : null}
        {layers.has("vessels") ? (
          <MapObjectCard longitude={focusState.longitude} latitude={focusState.latitude} offset={[0, -32]}>
            <MapObjectCardHeader icon={<Ship />}>{focus.name}</MapObjectCardHeader>
            <MapObjectCardContent>
              <MapPropertyList>
                <MapProperty label="Status">{focusState.status}</MapProperty>
                <MapProperty label="Speed" unit="kn">
                  {focusState.speedKn.toFixed(1)}
                </MapProperty>
                <MapProperty label="Draught" unit="m">
                  {focus.draughtM.toFixed(1)}
                </MapProperty>
                <MapProperty label="Arrives">Day {Math.round(getArrivalDay({ vessel: focus, route: focusRoute }))}</MapProperty>
              </MapPropertyList>
            </MapObjectCardContent>
          </MapObjectCard>
        ) : null}
        <MapControls />
        <MapScale unit="nautical" />
      </Map>
    </WorkspaceMap>
  );
}
