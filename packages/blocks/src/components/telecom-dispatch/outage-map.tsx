"use client";

import { Cable, RadioTower, TriangleAlert, Van } from "lucide-react";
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
  colorBy,
  type MapCoordinates,
  type MapFillPaint,
  type MapLinePaint,
} from "@splitscale/ferrite-map";
import { WorkspaceMap } from "@/components/shared/workspace";
import { CUT_STOP, DISPATCH_JOBS, DISPATCH_VIEW, FIBER_ROUTE, SEVERITY_INTENT, SITE_STATUS_META } from "@/lib/constants/telecom-dispatch";
import { formatMinutes, getCutDistanceMeters, getDrivePath, getIsochrones, getSlaLeft } from "@/lib/helpers/telecom-dispatch";
import type { DispatchJob, SiteState, TechnicianMatch, TelecomLayer } from "@/lib/types/telecom-dispatch";

const FIBER_CUT = DISPATCH_JOBS[0];
const CUT_POINT: MapCoordinates = FIBER_CUT ? [FIBER_CUT.longitude, FIBER_CUT.latitude] : DISPATCH_VIEW.center;
const FIBER_SECTIONS = [
  { id: "lit", coordinates: [...FIBER_ROUTE.slice(0, CUT_STOP + 1), CUT_POINT] },
  { id: "dark", coordinates: [CUT_POINT, ...FIBER_ROUTE.slice(CUT_STOP + 1)] },
];
const FIBER_PAINT: MapLinePaint = {
  "line-color": colorBy({ property: "id", colors: { dark: "var(--frte-intent-danger)" }, fallback: "var(--frte-intent-success)" }),
};
const ISOCHRONE_COLOR = colorBy({
  property: "id",
  colors: { "15 min": "var(--frte-intent-success)", "30 min": "var(--frte-intent-warning)" },
  fallback: "var(--frte-text-muted)",
});
const ISOCHRONE_FILL: MapFillPaint = { "fill-opacity": 0.12 };
const DRIVE_PAINT: MapLinePaint = { "line-color": "var(--frte-intent-primary)", "line-dasharray": [1, 1] };

export type OutageMapProps = {
  job: DispatchJob;
  sites: readonly SiteState[];
  matches: readonly TechnicianMatch[];
  match: TechnicianMatch | undefined;
  layers: ReadonlySet<TelecomLayer>;
  onSelectJob: (id: string) => void;
  onSelectTechnician: (id: string) => void;
};

export function OutageMap({ job, sites, matches, match, layers, onSelectJob, onSelectTechnician }: OutageMapProps) {
  const isochrones = useMemo(() => getIsochrones(job), [job]);
  const drive = useMemo(() => (match ? [{ id: "drive", coordinates: getDrivePath({ from: match.technician, to: job }) }] : []), [match, job]);
  const isFiberCut = job.id === FIBER_CUT?.id;

  return (
    <WorkspaceMap>
      <Map {...DISPATCH_VIEW}>
        {layers.has("isochrones") ? (
          <MapZones data={isochrones} color={ISOCHRONE_COLOR} fillPaint={ISOCHRONE_FILL} interactive={false} beforeId="lines-fiber-hit" />
        ) : null}
        {layers.has("fiber") ? <MapLines id="fiber" data={FIBER_SECTIONS} paint={FIBER_PAINT} interactive={false} /> : null}
        {match ? <MapLines id="drive" data={drive} paint={DRIVE_PAINT} interactive={false} /> : null}
        {layers.has("sites")
          ? sites.map(({ id, name, customers, status, hasMicrowaveBackup, longitude, latitude }) => (
              <MapMarker key={id} longitude={longitude} latitude={latitude}>
                <MarkerContent className="cursor-default">
                  <MapPin size="sm" intent={SITE_STATUS_META[status].intent} selected={job.siteIds.includes(id)}>
                    <RadioTower />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>
                  <p className="font-medium">
                    {id}, {name}
                  </p>
                  <p className="text-fg-muted">
                    {status}
                    {status === "Degraded" && hasMicrowaveBackup ? ", on microwave backup" : null}, {customers.toLocaleString("en-US")} customers
                  </p>
                </MarkerTooltip>
              </MapMarker>
            ))
          : null}
        {layers.has("technicians")
          ? matches.map(({ technician, driveMinutes, isReady }) => (
              <MapMarker key={technician.id} longitude={technician.longitude} latitude={technician.latitude} onClick={() => onSelectTechnician(technician.id)}>
                <MarkerContent>
                  <MapPin intent={isReady ? "primary" : "none"} selected={technician.id === match?.technician.id}>
                    <Van />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>
                  {technician.name}, {technician.status.toLowerCase()}, {formatMinutes(driveMinutes)} away
                </MarkerTooltip>
              </MapMarker>
            ))
          : null}
        {DISPATCH_JOBS.map(({ id, title, severity, longitude, latitude }) => (
          <MapMarker key={id} longitude={longitude} latitude={latitude} offset={id === FIBER_CUT?.id ? [0, 0] : [16, -16]} onClick={() => onSelectJob(id)}>
            <MarkerContent>
              <MapPin size={id === job.id ? "default" : "sm"} intent={SEVERITY_INTENT[severity]} selected={id === job.id}>
                {id === FIBER_CUT?.id ? <Cable /> : <TriangleAlert />}
              </MapPin>
            </MarkerContent>
            <MarkerTooltip>{title}</MarkerTooltip>
          </MapMarker>
        ))}
        <MapObjectCard longitude={job.longitude} latitude={job.latitude} offset={[0, -40]}>
          <MapObjectCardHeader count={job.priority}>{job.title}</MapObjectCardHeader>
          <MapObjectCardContent>
            <MapPropertyList>
              <MapProperty label="Severity">{job.severity}</MapProperty>
              <MapProperty label="SLA left">{formatMinutes(getSlaLeft(job))}</MapProperty>
              {isFiberCut ? (
                <MapProperty label="OTDR distance" unit="m">
                  {getCutDistanceMeters(job).toLocaleString("en-US")}
                </MapProperty>
              ) : null}
            </MapPropertyList>
          </MapObjectCardContent>
        </MapObjectCard>
        <MapControls />
        <MapScale />
      </Map>
    </WorkspaceMap>
  );
}
