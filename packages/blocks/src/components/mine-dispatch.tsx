"use client";

import { Pickaxe } from "lucide-react";
import { useMemo, useState } from "react";
import { MapLegend, MapLegendItem, MapTimeline, useMapPlayback } from "@splitscale/ferrite-map";
import { FleetPanel } from "@/components/mine-dispatch/fleet-panel";
import { PitMap } from "@/components/mine-dispatch/pit-map";
import { LayerPanel } from "@/components/shared/layer-panel";
import { ObjectList } from "@/components/shared/object-list";
import { ObjectRow } from "@/components/shared/object-row";
import { Stat } from "@/components/shared/stat";
import { StatusDot } from "@/components/shared/status-dot";
import { Workspace, WorkspaceBody, WorkspaceFigures, WorkspaceFooter, WorkspaceHeader, WorkspaceSection } from "@/components/shared/workspace";
import { useActivityLog } from "@/hooks/use-activity-log";
import { useToggleSet } from "@/hooks/use-toggle-set";
import { BLAST, CRUSHER, SHIFT_MINUTES, SHOVELS, TRUCK_STATE_INTENT, TRUCKS } from "@/lib/constants/mine-dispatch";
import { findShovel, formatShiftTime, getPerformance, getTruckPositions } from "@/lib/helpers/mine-dispatch";
import type { MineLayer, ShovelId } from "@/lib/types/mine-dispatch";

const FIRST_TRUCK = "HT-401";

export function MineDispatch() {
  const playback = useMapPlayback({ min: SHIFT_MINUTES.start, max: SHIFT_MINUTES.end, step: SHIFT_MINUTES.step, intervalMs: 250 });
  const layers = useToggleSet<MineLayer>(["trucks", "roads", "pit", "blast"]);
  const log = useActivityLog({ prefix: "DSP", firstNumber: 9040 });
  const [trucks, setTrucks] = useState(TRUCKS);
  const [selectedId, setSelectedId] = useState(FIRST_TRUCK);
  const [stoodOff, setStoodOff] = useState(false);
  const [isArmed, setIsArmed] = useState(false);
  const minute = playback.value;
  const positions = useMemo(() => getTruckPositions({ trucks, minute, stoodOff }), [trucks, minute, stoodOff]);
  const performances = useMemo(
    () => SHOVELS.map((shovel) => ({ shovel, ...getPerformance({ shovel, trucks: trucks.filter(({ shovelId }) => shovelId === shovel.id).length }) })),
    [trucks],
  );
  const selected = positions.find(({ id }) => id === selectedId) ?? positions[0];
  const tonnesPerHour = performances.reduce((total, performance) => total + performance.tonnesPerHour, 0);
  const queueHours = performances.reduce((total, { trucks: count, queueMinutes, cycleMinutes }) => total + (count * queueMinutes) / cycleMinutes, 0);
  const emissions = performances.reduce((total, performance) => total + performance.kgCo2PerTonne * performance.tonnesPerHour, 0) / tonnesPerHour;

  const reassign = ({ truckId, shovelId }: { truckId: string; shovelId: ShovelId }) => {
    setTrucks((current) => current.map((truck) => (truck.id === truckId ? { ...truck, shovelId } : truck)));
    log.record({ title: `${truckId} to ${findShovel(shovelId).name}`, target: "fleet management" });
  };
  const standOff = () => {
    setStoodOff(true);
    log.record({ title: `Stand-off from ${formatShiftTime(BLAST.clearFromMinute)} for ${BLAST.id}`, target: "fleet management" });
  };
  const arm = () => {
    setIsArmed(true);
    log.record({ title: `${BLAST.id} armed for ${formatShiftTime(BLAST.fireMinute)}`, target: "blast control" });
  };

  return (
    <Workspace>
      <WorkspaceHeader icon={<Pickaxe />} title="Mine dispatch" description="Where is the haul cycle losing tonnes, and is the blast zone clear?">
        <WorkspaceFigures>
          <Stat label="Production">{Math.round(tonnesPerHour).toLocaleString("en-US")} t/h</Stat>
          <Stat label="Crusher load">{Math.round((tonnesPerHour / CRUSHER.capacityTonnesPerHour) * 100)}%</Stat>
          <Stat label="Trucks lost to queues">{queueHours.toFixed(1)}</Stat>
          <Stat label="Emissions">{emissions.toFixed(2)} kg CO2/t</Stat>
        </WorkspaceFigures>
      </WorkspaceHeader>
      <WorkspaceBody>
        <LayerPanel<MineLayer>
          visible={layers.values}
          onToggle={layers.toggle}
          layers={[
            {
              id: "trucks",
              label: "Haul trucks",
              count: trucks.length,
              legend: (
                <MapLegend>
                  {Object.entries(TRUCK_STATE_INTENT).map(([state, intent]) => (
                    <MapLegendItem key={state} intent={intent}>
                      {state}
                    </MapLegendItem>
                  ))}
                </MapLegend>
              ),
            },
            { id: "roads", label: "Haul roads", count: SHOVELS.length },
            { id: "pit", label: "Pit benches and dump" },
            {
              id: "blast",
              label: `Blast ${BLAST.id}`,
              legend: (
                <MapLegend>
                  <MapLegendItem intent="danger">Equipment, {BLAST.equipmentRadiusKm * 1000} m</MapLegendItem>
                  <MapLegendItem intent="warning">People, {BLAST.personnelRadiusKm * 1000} m</MapLegendItem>
                </MapLegend>
              ),
            },
          ]}
        >
          <WorkspaceSection title="Trucks">
            <ObjectList>
            {positions.map(({ id, shovelId, state }) => (
              <ObjectRow
                key={id}
                icon={<StatusDot intent={TRUCK_STATE_INTENT[state]} />}
                title={id}
                detail={findShovel(shovelId).name}
                trailing={state}
                selected={id === selected?.id}
                onClick={() => setSelectedId(id)}
              />
            ))}
            </ObjectList>
          </WorkspaceSection>
        </LayerPanel>
        {selected ? (
          <>
            <PitMap positions={positions} performances={performances} selected={selected} isArmed={isArmed} layers={layers.values} onSelectTruck={setSelectedId} />
            <FleetPanel
              key={selected.id}
              truck={selected}
              trucks={trucks}
              performances={performances}
              minute={minute}
              stoodOff={stoodOff}
              isArmed={isArmed}
              entries={log.entries}
              onReassign={reassign}
              onStandOff={standOff}
              onArm={arm}
            />
          </>
        ) : null}
      </WorkspaceBody>
      <WorkspaceFooter>
        <MapTimeline
          value={minute}
          min={SHIFT_MINUTES.start}
          max={SHIFT_MINUTES.end}
          step={SHIFT_MINUTES.step}
          onValueChange={playback.setValue}
          formatValue={formatShiftTime}
          isPlaying={playback.isPlaying}
          onPlayToggle={playback.toggle}
          events={[{ time: BLAST.fireMinute, label: `${BLAST.id} fires`, intent: "danger" }]}
        />
      </WorkspaceFooter>
    </Workspace>
  );
}
