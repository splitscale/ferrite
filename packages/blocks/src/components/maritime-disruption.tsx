"use client";

import { Ship } from "lucide-react";
import { useMemo, useState } from "react";
import { MapLegend, MapLegendItem, MapLegendRamp, MapTimeline, useMapPlayback } from "@splitscale/ferrite-map";
import { RecoveryPanel } from "@/components/maritime-disruption/recovery-panel";
import { VoyageMap } from "@/components/maritime-disruption/voyage-map";
import { LayerPanel } from "@/components/shared/layer-panel";
import { ObjectList } from "@/components/shared/object-list";
import { ObjectRow } from "@/components/shared/object-row";
import { Stat } from "@/components/shared/stat";
import { StatusDot } from "@/components/shared/status-dot";
import { Workspace, WorkspaceBody, WorkspaceFigures, WorkspaceFooter, WorkspaceHeader, WorkspaceSection } from "@/components/shared/workspace";
import { useActivityLog } from "@/hooks/use-activity-log";
import { useToggleSet } from "@/hooks/use-toggle-set";
import { CONGESTION_ZONES, SPEED_RAMP, SUEZ_WAIT_DAYS, VESSELS, VOYAGE_DAYS } from "@/lib/constants/maritime-disruption";
import { assessShipments, formatDay, formatDollars } from "@/lib/helpers/maritime-disruption";
import type { AssessedShipment, MaritimeLayer, Recovery, RecoveryId, RouteName } from "@/lib/types/maritime-disruption";

const FIRST_SHIPMENT = "PO-48227";

export function MaritimeDisruption() {
  const playback = useMapPlayback({ min: VOYAGE_DAYS.start, max: VOYAGE_DAYS.end, step: VOYAGE_DAYS.step });
  const layers = useToggleSet<MaritimeLayer>(["vessels", "tracks", "congestion"]);
  const log = useActivityLog({ prefix: "CHG", firstNumber: 7310 });
  const [routes, setRoutes] = useState<Readonly<Record<string, RouteName>>>({});
  const [decisions, setDecisions] = useState<Readonly<Record<string, RecoveryId>>>({});
  const [selectedId, setSelectedId] = useState(FIRST_SHIPMENT);
  const [optionId, setOptionId] = useState<RecoveryId>("reroute");
  const shipments = useMemo(() => assessShipments({ routes, decisions }), [routes, decisions]);
  const selected = shipments.find(({ id }) => id === selectedId) ?? shipments[0];
  const atRisk = shipments.filter(({ current }) => current.gapDays > 0);

  const select = (id: string) => {
    setSelectedId(id);
    setOptionId("keep");
  };
  const submit = ({ shipment, recovery }: { shipment: AssessedShipment; recovery: Recovery }) => {
    if (recovery.id === "reroute") setRoutes((current) => ({ ...current, [shipment.vessel.id]: "cape" }));
    else setDecisions((current) => ({ ...current, [shipment.id]: recovery.id }));
    log.record({
      title: `${shipment.id}: ${recovery.label}`,
      target: recovery.id === "reroute" ? "transport management" : "ERP purchasing",
    });
    setOptionId("keep");
  };

  return (
    <Workspace>
      <WorkspaceHeader icon={<Ship />} title="Maritime disruption" description="Which orders run out of stock before the ship arrives, and what fixes it?">
        <WorkspaceFigures>
          <Stat label="Orders short">
            {atRisk.length}
            <span className="font-normal text-fg-muted">/{shipments.length}</span>
          </Stat>
          <Stat label="Stockout cost">{formatDollars(shipments.reduce((total, { current }) => total + current.totalCost - current.recoveryCost, 0))}</Stat>
          <Stat label="Recovery spend">{formatDollars(shipments.reduce((total, { current }) => total + current.recoveryCost, 0))}</Stat>
          <Stat label="Suez wait">{SUEZ_WAIT_DAYS} days</Stat>
        </WorkspaceFigures>
      </WorkspaceHeader>
      <WorkspaceBody>
        <LayerPanel<MaritimeLayer>
          visible={layers.values}
          onToggle={layers.toggle}
          layers={[
            { id: "vessels", label: "Vessels", count: VESSELS.length },
            {
              id: "tracks",
              label: "Voyage by speed",
              legend: <MapLegendRamp colors={SPEED_RAMP.map(([, color]) => color)} low="0 kn" high="18 kn" />,
            },
            {
              id: "congestion",
              label: "Port congestion",
              count: CONGESTION_ZONES.length,
              legend: (
                <MapLegend>
                  <MapLegendItem intent="danger">Wait over 5 days</MapLegendItem>
                  <MapLegendItem intent="warning">Wait 2 to 5 days</MapLegendItem>
                  <MapLegendItem intent="success">Wait under 2 days</MapLegendItem>
                </MapLegend>
              ),
            },
          ]}
        >
          <WorkspaceSection title="Purchase orders">
            <ObjectList>
            {shipments.map(({ id, part, vessel, current }) => (
              <ObjectRow
                key={id}
                icon={<StatusDot intent={current.gapDays > 0 ? "danger" : "success"} />}
                title={part}
                detail={`${id}, ${vessel.name}`}
                trailing={current.gapDays > 0 ? `${current.gapDays.toFixed(1)} d short` : "On time"}
                selected={id === selected?.id}
                onClick={() => select(id)}
              />
            ))}
            </ObjectList>
          </WorkspaceSection>
        </LayerPanel>
        {selected ? (
          <>
            <VoyageMap
              day={playback.value}
              routes={routes}
              layers={layers.values}
              selected={selected}
              showCape={optionId === "reroute"}
              onSelectVessel={(vesselId) => {
                const first = shipments.find(({ vessel }) => vessel.id === vesselId);
                if (first) select(first.id);
              }}
            />
            <RecoveryPanel
              shipment={selected}
              shipments={shipments}
              optionId={optionId}
              entries={log.entries}
              onOptionChange={setOptionId}
              onSelect={select}
              onSubmit={submit}
            />
          </>
        ) : null}
      </WorkspaceBody>
      <WorkspaceFooter>
        <MapTimeline
          value={playback.value}
          min={VOYAGE_DAYS.start}
          max={VOYAGE_DAYS.end}
          step={VOYAGE_DAYS.step}
          onValueChange={playback.setValue}
          formatValue={formatDay}
          isPlaying={playback.isPlaying}
          onPlayToggle={playback.toggle}
          events={
            selected
              ? [
                  { time: selected.stockoutDay, label: `${selected.part} runs out`, intent: "danger" },
                  { time: selected.current.arrivalDay, label: `${selected.part} arrives`, intent: "success" },
                ]
              : []
          }
        />
      </WorkspaceFooter>
    </Workspace>
  );
}
