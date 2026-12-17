"use client";

import { useState } from "react";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@splitscale/ferrite";
import { MapProperty, MapPropertyList } from "@splitscale/ferrite-map";
import { ActionForm } from "@/components/shared/action-form";
import { ActivityLog } from "@/components/shared/activity-log";
import { SelectField } from "@/components/shared/form-fields";
import { WorkspaceNote, WorkspacePanel, WorkspaceSection } from "@/components/shared/workspace";
import { BLAST, SHOVELS } from "@/lib/constants/mine-dispatch";
import { findShovel, formatShiftTime, getBlastChecks, getReassignChecks, getTruckPositions, isInBlastZone } from "@/lib/helpers/mine-dispatch";
import type { HaulTruck, Shovel, ShovelId, ShovelPerformance, TruckPosition } from "@/lib/types/mine-dispatch";
import type { ActivityEntry } from "@/lib/types/workspace";

type FleetAction = "reassign" | "blast";

export type FleetPanelProps = {
  truck: TruckPosition;
  trucks: readonly HaulTruck[];
  performances: readonly (ShovelPerformance & { shovel: Shovel })[];
  minute: number;
  stoodOff: boolean;
  isArmed: boolean;
  entries: readonly ActivityEntry[];
  onReassign: (change: { truckId: string; shovelId: ShovelId }) => void;
  onStandOff: () => void;
  onArm: () => void;
};

export function FleetPanel({ truck, trucks, performances, minute, stoodOff, isArmed, entries, onReassign, onStandOff, onArm }: FleetPanelProps) {
  const [action, setAction] = useState<FleetAction>("reassign");
  const [targetId, setTargetId] = useState<ShovelId>(SHOVELS.find(({ id }) => id !== truck.shovelId)?.id ?? truck.shovelId);
  const target = findShovel(targetId);
  const targetTrucks = trucks.filter(({ shovelId }) => shovelId === targetId).length;
  const inside = getTruckPositions({ trucks, minute: BLAST.fireMinute, stoodOff }).filter(isInBlastZone);

  return (
    <WorkspacePanel aria-label="Selection">
      <WorkspaceSection title="Shovels">
        {performances.map(({ shovel, trucks: count, matchFactor, cycleMinutes, queueMinutes, tonnesPerHour, haulKm }) => (
          <div key={shovel.id}>
            <p className="font-medium">{shovel.name}</p>
            <MapPropertyList>
              <MapProperty label="Trucks">{count}</MapProperty>
              <MapProperty label="Match factor">{matchFactor.toFixed(2)}</MapProperty>
              <MapProperty label="Cycle time" unit="min">
                {cycleMinutes.toFixed(1)}
              </MapProperty>
              <MapProperty label="Queue time" unit="min">
                {queueMinutes.toFixed(1)}
              </MapProperty>
              <MapProperty label="Haul" unit="km">
                {haulKm.toFixed(1)}
              </MapProperty>
              <MapProperty label="Production" unit="t/h">
                {Math.round(tonnesPerHour).toLocaleString("en-US")}
              </MapProperty>
            </MapPropertyList>
          </div>
        ))}
        <WorkspaceNote>Above 1.00, trucks queue. Below 1.00, the shovel waits.</WorkspaceNote>
      </WorkspaceSection>
      <WorkspaceSection title="Actions">
        <Tabs value={action} onValueChange={(value) => setAction(value as FleetAction)}>
          <TabsList>
            <TabsTrigger value="reassign">Reassign {truck.id}</TabsTrigger>
            <TabsTrigger value="blast">Blast</TabsTrigger>
          </TabsList>
          <TabsContent value="reassign" className="pt-1">
            <ActionForm
              target="fleet management"
              submitLabel={`Send to ${target.name}`}
              checks={getReassignChecks({ truck, target, targetTrucks })}
              onSubmit={() => onReassign({ truckId: truck.id, shovelId: targetId })}
            >
              <SelectField label="New shovel" value={targetId} options={SHOVELS.map(({ id, name }) => ({ value: id, label: name }))} onValueChange={setTargetId} />
            </ActionForm>
          </TabsContent>
          <TabsContent value="blast" className="flex flex-col gap-2 pt-1">
            <p>
              {BLAST.id} fires at {formatShiftTime(BLAST.fireMinute)}
            </p>
            <Button disabled={stoodOff || minute >= BLAST.clearFromMinute} onClick={onStandOff}>
              {stoodOff ? "Stand-off sent" : `Stand trucks off from ${formatShiftTime(BLAST.clearFromMinute)}`}
            </Button>
            {isArmed ? (
              <WorkspaceNote>Armed. All clear at {formatShiftTime(BLAST.allClearMinute)}.</WorkspaceNote>
            ) : (
              <ActionForm target="blast control" submitLabel="Arm blast" checks={getBlastChecks({ inside, stoodOff, minute })} onSubmit={onArm} />
            )}
          </TabsContent>
        </Tabs>
      </WorkspaceSection>
      <WorkspaceSection title="Activity">
        <ActivityLog entries={entries} />
      </WorkspaceSection>
    </WorkspacePanel>
  );
}
