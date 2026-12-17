"use client";

import { Flame } from "lucide-react";
import { useMemo, useState } from "react";
import { MapLegend, MapLegendItem, MapTimeline, useMapPlayback } from "@splitscale/ferrite-map";
import { IncidentMap } from "@/components/emergency-response/incident-map";
import { IncidentPanel } from "@/components/emergency-response/incident-panel";
import { LayerPanel } from "@/components/shared/layer-panel";
import { ObjectList } from "@/components/shared/object-list";
import { ObjectRow } from "@/components/shared/object-row";
import { Stat } from "@/components/shared/stat";
import { StatusDot } from "@/components/shared/status-dot";
import { Workspace, WorkspaceBody, WorkspaceFigures, WorkspaceFooter, WorkspaceHeader, WorkspaceSection } from "@/components/shared/workspace";
import { useActivityLog } from "@/hooks/use-activity-log";
import { useToggleSet } from "@/hooks/use-toggle-set";
import { EVACUATION_LEVELS, FIRE, INCIDENT_HOURS, RESOURCES, SHELTERS, WAREHOUSES } from "@/lib/constants/emergency-response";
import { assessZones, formatIncidentTime, getPerimeterAcres, getShelterNeed, getSpaces, getTransportNeed } from "@/lib/helpers/emergency-response";
import type { EmergencyLayer, EmergencyLink, EvacuationLevel, EvacuationOrder, Shelter, Warehouse } from "@/lib/types/emergency-response";

const FIRST_ZONE = "SV-13";

export function EmergencyResponse() {
  const playback = useMapPlayback({ min: INCIDENT_HOURS.start, max: INCIDENT_HOURS.end, step: INCIDENT_HOURS.step });
  const layers = useToggleSet<EmergencyLayer>(["perimeter", "zones", "shelters", "resources"]);
  const links = useToggleSet<EmergencyLink>(["facilities"]);
  const log = useActivityLog({ prefix: "ICS", firstNumber: 412 });
  const [levels, setLevels] = useState<Readonly<Record<string, EvacuationLevel>>>({});
  const [shelters, setShelters] = useState(SHELTERS);
  const [warehouses, setWarehouses] = useState(WAREHOUSES);
  const [resources, setResources] = useState(RESOURCES);
  const [selectedId, setSelectedId] = useState(FIRST_ZONE);
  const hour = playback.value;
  const zones = useMemo(() => assessZones({ levels, hour }), [levels, hour]);
  const selected = zones.find(({ id }) => id === selectedId) ?? zones[0];
  const threatened = zones.filter(({ impactHour, level }) => impactHour !== null && level !== "order");

  const order = ({ zoneId, level, shelterId }: EvacuationOrder) => {
    const zone = zones.find(({ id }) => id === zoneId);
    if (!zone) return;
    setLevels((current) => ({ ...current, [zoneId]: level }));
    if (level === "order") {
      setShelters((current) => current.map((shelter) => (shelter.id === shelterId ? { ...shelter, occupancy: shelter.occupancy + getShelterNeed(zone) } : shelter)));
      const assigned = resources
        .filter(({ kind, status }) => kind === "Ambulance" && status === "Available")
        .slice(0, getTransportNeed(zoneId))
        .map(({ id }) => id);
      setResources((current) => current.map((resource) => (assigned.includes(resource.id) ? { ...resource, status: "Assigned" } : resource)));
    }
    log.record({ title: `${zoneId}: ${EVACUATION_LEVELS[level].label}`, target: "mass notification" });
  };
  const supply = ({ shelter, warehouse, liters }: { shelter: Shelter; warehouse: Warehouse; liters: number }) => {
    setShelters((current) => current.map((item) => (item.id === shelter.id ? { ...item, waterLiters: item.waterLiters + liters } : item)));
    setWarehouses((current) => current.map((item) => (item.id === warehouse.id ? { ...item, waterLiters: item.waterLiters - liters } : item)));
    log.record({ title: `${liters.toLocaleString("en-US")} L of water to ${shelter.name}`, target: "logistics" });
  };

  return (
    <Workspace>
      <WorkspaceHeader icon={<Flame />} title="Emergency response" description="Exercise only. Who is in the path of the fire, and can they get out in time?">
        <WorkspaceFigures>
          <Stat label="Fire size">{Math.round(getPerimeterAcres(hour)).toLocaleString("en-US")} acres</Stat>
          <Stat label="Contained">{FIRE.containmentPercent}%</Stat>
          <Stat label="In the path, not ordered out">{threatened.reduce((total, { residents }) => total + residents, 0).toLocaleString("en-US")}</Stat>
          <Stat label="Shelter spaces">{shelters.reduce((total, shelter) => total + getSpaces(shelter), 0).toLocaleString("en-US")}</Stat>
        </WorkspaceFigures>
      </WorkspaceHeader>
      <WorkspaceBody>
        <LayerPanel<EmergencyLayer>
          visible={layers.values}
          onToggle={layers.toggle}
          layers={[
            {
              id: "perimeter",
              label: "Fire perimeter",
              legend: (
                <MapLegend>
                  <MapLegendItem intent="danger">At the selected time</MapLegendItem>
                  <MapLegendItem intent="danger" shape="line">
                    Forecast at {formatIncidentTime(INCIDENT_HOURS.end)}
                  </MapLegendItem>
                </MapLegend>
              ),
            },
            {
              id: "zones",
              label: "Evacuation zones",
              count: zones.length,
              legend: (
                <MapLegend>
                  {Object.values(EVACUATION_LEVELS).map(({ label, intent }) => (
                    <MapLegendItem key={label} intent={intent}>
                      {label}
                    </MapLegendItem>
                  ))}
                </MapLegend>
              ),
            },
            { id: "shelters", label: "Shelters", count: shelters.length },
            { id: "resources", label: "Resources", count: resources.length },
          ]}
        >
          <WorkspaceSection title="Zones">
            <ObjectList>
            {zones.map(({ id, name, level, impactHour, isBurning }) => (
              <ObjectRow
                key={id}
                icon={<StatusDot intent={EVACUATION_LEVELS[level].intent} />}
                title={name}
                detail={id}
                trailing={isBurning ? "Fire in zone" : impactHour === null ? "Not in path" : `Fire ${formatIncidentTime(impactHour)}`}
                selected={id === selected?.id}
                onClick={() => setSelectedId(id)}
              />
            ))}
            </ObjectList>
          </WorkspaceSection>
        </LayerPanel>
        {selected ? (
          <>
            <IncidentMap
              hour={hour}
              zones={zones}
              selected={selected}
              shelters={shelters}
              resources={resources}
              layers={layers.values}
              links={links.values}
              onSelectZone={setSelectedId}
            />
            <IncidentPanel
              key={selected.id}
              zone={selected}
              hour={hour}
              shelters={shelters}
              warehouses={warehouses}
              resources={resources}
              links={links.values}
              entries={log.entries}
              onToggleLink={links.toggle}
              onOrder={order}
              onSupply={supply}
            />
          </>
        ) : null}
      </WorkspaceBody>
      <WorkspaceFooter>
        <MapTimeline
          value={hour}
          min={INCIDENT_HOURS.start}
          max={INCIDENT_HOURS.end}
          step={INCIDENT_HOURS.step}
          onValueChange={playback.setValue}
          formatValue={formatIncidentTime}
          isPlaying={playback.isPlaying}
          onPlayToggle={playback.toggle}
          events={zones.flatMap(({ name, impactHour, level }) =>
            impactHour === null ? [] : [{ time: impactHour, label: `Fire reaches ${name}`, intent: EVACUATION_LEVELS[level].intent }],
          )}
        />
      </WorkspaceFooter>
    </Workspace>
  );
}
