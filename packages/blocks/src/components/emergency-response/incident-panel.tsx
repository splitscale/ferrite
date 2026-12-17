"use client";

import { useState } from "react";
import { Badge, Tabs, TabsContent, TabsList, TabsTrigger } from "@splitscale/ferrite";
import { MapProperty, MapPropertyList } from "@splitscale/ferrite-map";
import { EvacuationForm } from "@/components/emergency-response/evacuation-form";
import { SupplyForm, type SupplyFormProps } from "@/components/emergency-response/supply-form";
import { ActivityLog } from "@/components/shared/activity-log";
import { SearchAround } from "@/components/shared/search-around";
import { WorkspacePanel, WorkspaceSection } from "@/components/shared/workspace";
import { EVACUATION_LEVELS, FACILITIES } from "@/lib/constants/emergency-response";
import { formatIncidentTime, getShelterNeed } from "@/lib/helpers/emergency-response";
import type { AssessedZone, EmergencyLink, EvacuationOrder, Resource } from "@/lib/types/emergency-response";
import type { ActivityEntry } from "@/lib/types/workspace";

type IncidentAction = "evacuate" | "supply";

export type IncidentPanelProps = SupplyFormProps & {
  zone: AssessedZone;
  hour: number;
  resources: readonly Resource[];
  links: ReadonlySet<EmergencyLink>;
  entries: readonly ActivityEntry[];
  onToggleLink: (link: EmergencyLink) => void;
  onOrder: (order: EvacuationOrder) => void;
};

export function IncidentPanel({ zone, hour, shelters, warehouses, resources, links, entries, onToggleLink, onOrder, onSupply }: IncidentPanelProps) {
  const [action, setAction] = useState<IncidentAction>("evacuate");
  const { label, intent } = EVACUATION_LEVELS[zone.level];
  const ambulances = resources.filter(({ kind, status }) => kind === "Ambulance" && status === "Available").length;

  return (
    <WorkspacePanel aria-label="Selection">
      <WorkspaceSection
        title={`${zone.name}, ${zone.id}`}
        action={
          <Badge intent={intent} variant="outline">
            {label}
          </Badge>
        }
      >
        <MapPropertyList>
          <MapProperty label="Residents">{zone.residents.toLocaleString("en-US")}</MapProperty>
          <MapProperty label="Likely to need shelter">{getShelterNeed(zone).toLocaleString("en-US")}</MapProperty>
          <MapProperty label="Road capacity" unit="vehicles an hour">
            {zone.roadCapacityPerHour}
          </MapProperty>
          <MapProperty label="Time to clear" unit="hours">
            {zone.clearanceHours.toFixed(1)}
          </MapProperty>
          <MapProperty label="Fire arrives">{zone.impactHour === null ? "Not forecast" : formatIncidentTime(zone.impactHour)}</MapProperty>
        </MapPropertyList>
        <SearchAround<EmergencyLink>
          active={links}
          onToggle={onToggleLink}
          links={[
            { id: "facilities", label: "Critical facilities", count: FACILITIES.filter(({ zoneId }) => zoneId === zone.id).length },
            { id: "shelters", label: "Shelters", count: shelters.length },
            { id: "ambulances", label: "Ambulances", count: ambulances },
          ]}
        />
      </WorkspaceSection>
      <WorkspaceSection title="Actions">
        <Tabs value={action} onValueChange={(value) => setAction(value as IncidentAction)}>
          <TabsList>
            <TabsTrigger value="evacuate">Evacuate zone</TabsTrigger>
            <TabsTrigger value="supply">Send water</TabsTrigger>
          </TabsList>
          <TabsContent value="evacuate" className="pt-1">
            <EvacuationForm zone={zone} hour={hour} shelters={shelters} ambulances={ambulances} onOrder={onOrder} />
          </TabsContent>
          <TabsContent value="supply" className="pt-1">
            <SupplyForm shelters={shelters} warehouses={warehouses} onSupply={onSupply} />
          </TabsContent>
        </Tabs>
      </WorkspaceSection>
      <WorkspaceSection title="Activity">
        <ActivityLog entries={entries} />
      </WorkspaceSection>
    </WorkspacePanel>
  );
}
