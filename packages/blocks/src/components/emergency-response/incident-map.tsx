"use client";

import { Ambulance, Droplets, Hospital, House, School, Tent, Truck, Users, type LucideIcon } from "lucide-react";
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
  MarkerTooltip,
  closeRing,
  colorBy,
  type MapFillPaint,
  type MapLinePaint,
} from "@splitscale/ferrite-map";
import { WorkspaceMap } from "@/components/shared/workspace";
import { EMERGENCY_VIEW, EVACUATION_LEVELS, FACILITIES, INCIDENT_HOURS } from "@/lib/constants/emergency-response";
import { formatIncidentTime, getPerimeter, getSpaces, getZoneLabel } from "@/lib/helpers/emergency-response";
import type { AssessedZone, EmergencyLayer, EmergencyLink, FacilityKind, Resource, ResourceStatus, Shelter } from "@/lib/types/emergency-response";

const FACILITY_ICONS: Readonly<Record<FacilityKind, LucideIcon>> = { Hospital, "Care home": House, School, "Water plant": Droplets };
const RESOURCE_ICONS: Readonly<Record<Resource["kind"], LucideIcon>> = { Ambulance, Engine: Truck, "Hand crew": Users };
const RESOURCE_INTENTS = { Available: "success", Assigned: "primary", "Out of service": "none" } as const satisfies Record<ResourceStatus, string>;
const ZONE_COLOR = colorBy({
  property: "level",
  colors: { order: EVACUATION_LEVELS.order.color, warning: EVACUATION_LEVELS.warning.color },
  fallback: EVACUATION_LEVELS.none.color,
});
const FIRE_FILL: MapFillPaint = { "fill-opacity": 0.6 };
const FORECAST_PAINT: MapLinePaint = { "line-color": "var(--frte-intent-danger)", "line-width": 2, "line-dasharray": [3, 2] };
const FORECAST = [{ id: "forecast", coordinates: closeRing(getPerimeter(INCIDENT_HOURS.end)) }];

export type IncidentMapProps = {
  hour: number;
  zones: readonly AssessedZone[];
  selected: AssessedZone;
  shelters: readonly Shelter[];
  resources: readonly Resource[];
  layers: ReadonlySet<EmergencyLayer>;
  links: ReadonlySet<EmergencyLink>;
  onSelectZone: (id: string) => void;
};

export function IncidentMap({ hour, zones, selected, shelters, resources, layers, links, onSelectZone }: IncidentMapProps) {
  const perimeter = useMemo(() => [{ id: "fire", coordinates: getPerimeter(hour) }], [hour]);
  const [longitude, latitude] = getZoneLabel(selected);

  return (
    <WorkspaceMap>
      <Map {...EMERGENCY_VIEW}>
        {layers.has("zones") ? (
          <MapZones<AssessedZone> data={zones} color={ZONE_COLOR} selectedIds={[selected.id]} beforeId="zones-fill-fire" onClick={({ id }) => onSelectZone(id)} />
        ) : null}
        {layers.has("perimeter") ? (
          <>
            <MapZones id="fire" data={perimeter} color="var(--frte-intent-danger)" fillPaint={FIRE_FILL} interactive={false} />
            <MapLines data={FORECAST} paint={FORECAST_PAINT} interactive={false} />
          </>
        ) : null}
        {links.has("facilities")
          ? FACILITIES.filter(({ zoneId }) => zoneId === selected.id).map((facility) => {
              const Icon = FACILITY_ICONS[facility.kind];
              return (
                <MapMarker key={facility.id} longitude={facility.longitude} latitude={facility.latitude}>
                  <MarkerContent className="cursor-default">
                    <MapPin size="sm" intent="warning">
                      <Icon />
                    </MapPin>
                  </MarkerContent>
                  <MarkerTooltip>
                    <p className="font-medium">{facility.name}</p>
                    <p className="text-fg-muted">
                      {facility.kind}
                      {facility.needsTransport > 0 ? `, needs ${facility.needsTransport} ambulances` : null}
                    </p>
                  </MarkerTooltip>
                </MapMarker>
              );
            })
          : null}
        {layers.has("shelters") || links.has("shelters")
          ? shelters.map((shelter) => (
              <MapMarker key={shelter.id} longitude={shelter.longitude} latitude={shelter.latitude}>
                <MarkerContent className="cursor-default">
                  <MapPin intent={getSpaces(shelter) > 0 ? "primary" : "danger"} selected={links.has("shelters")}>
                    <Tent />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>
                  <p className="font-medium">{shelter.name}</p>
                  <p className="text-fg-muted">
                    {shelter.occupancy} of {shelter.capacity} spaces used, {shelter.acceptsPets ? "pets allowed" : "no pets"},{" "}
                    {shelter.hasGenerator ? "has a generator" : "no generator"}
                  </p>
                </MarkerTooltip>
              </MapMarker>
            ))
          : null}
        {layers.has("resources")
          ? resources.map(({ id, name, kind, status, longitude: x, latitude: y }) => {
              const Icon = RESOURCE_ICONS[kind];
              return (
                <MapMarker key={id} longitude={x} latitude={y}>
                  <MarkerContent className="cursor-default">
                    <MapPin size="sm" intent={RESOURCE_INTENTS[status]} selected={kind === "Ambulance" && links.has("ambulances")}>
                      <Icon />
                    </MapPin>
                  </MarkerContent>
                  <MarkerTooltip>
                    {name}, {status.toLowerCase()}
                  </MarkerTooltip>
                </MapMarker>
              );
            })
          : null}
        <MapObjectCard longitude={longitude} latitude={latitude} offset={[0, -36]}>
          <MapObjectCardHeader>{selected.name}</MapObjectCardHeader>
          <MapObjectCardContent>
            <MapPropertyList>
              <MapProperty label="Level">{EVACUATION_LEVELS[selected.level].label}</MapProperty>
              <MapProperty label="Residents">{selected.residents.toLocaleString("en-US")}</MapProperty>
              <MapProperty label="Fire arrives">{selected.impactHour === null ? "Not forecast" : formatIncidentTime(selected.impactHour)}</MapProperty>
            </MapPropertyList>
          </MapObjectCardContent>
        </MapObjectCard>
        <MapControls />
        <MapScale unit="imperial" />
      </Map>
    </WorkspaceMap>
  );
}
