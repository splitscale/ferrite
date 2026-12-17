"use client";

import { Badge } from "@splitscale/ferrite";
import { MapProperty, MapPropertyList } from "@splitscale/ferrite-map";
import { ActionForm } from "@/components/shared/action-form";
import { ActivityLog } from "@/components/shared/activity-log";
import { ObjectList } from "@/components/shared/object-list";
import { ObjectRow } from "@/components/shared/object-row";
import { WorkspaceNote, WorkspacePanel, WorkspaceSection } from "@/components/shared/workspace";
import { SHIPPING_ROUTES } from "@/lib/constants/maritime-disruption";
import { ROUTE_NM, formatDay, formatDollars, getArrivalDay, getRecoveryChecks } from "@/lib/helpers/maritime-disruption";
import type { AssessedShipment, Recovery, RecoveryId } from "@/lib/types/maritime-disruption";
import type { ActivityEntry } from "@/lib/types/workspace";

export type RecoveryPanelProps = {
  shipment: AssessedShipment;
  shipments: readonly AssessedShipment[];
  optionId: RecoveryId;
  entries: readonly ActivityEntry[];
  onOptionChange: (id: RecoveryId) => void;
  onSelect: (id: string) => void;
  onSubmit: (change: { shipment: AssessedShipment; recovery: Recovery }) => void;
};

export function RecoveryPanel({ shipment, shipments, optionId, entries, onOptionChange, onSelect, onSubmit }: RecoveryPanelProps) {
  const { vessel, route, current, recoveries, stockoutDay, isRecovered } = shipment;
  const option = recoveries.find(({ id }) => id === optionId) ?? current;
  const aboard = shipments.filter((other) => other.vessel.id === vessel.id && other.id !== shipment.id);
  const delayDays = Math.max(0, getArrivalDay({ vessel, route }) - vessel.plannedArrivalDay);

  return (
    <WorkspacePanel aria-label="Selection">
      <WorkspaceSection
        title={`${shipment.id}, ${shipment.part}`}
        action={current.gapDays > 0 ? <Badge intent="danger" variant="outline">Short</Badge> : <Badge intent="success" variant="outline">Covered</Badge>}
      >
        <MapPropertyList>
          <MapProperty label="Supplier">{shipment.supplier}</MapProperty>
          <MapProperty label="Vessel">{vessel.name}</MapProperty>
          <MapProperty label="Route" unit="nmi">
            {SHIPPING_ROUTES[route].label}, {Math.round(ROUTE_NM[route]).toLocaleString("en-US")}
          </MapProperty>
          <MapProperty label="Vessel delay" unit="days">
            {delayDays.toFixed(1)}
          </MapProperty>
          <MapProperty label="Quantity" unit="units">
            {shipment.units.toLocaleString("en-US")}
          </MapProperty>
          <MapProperty label="On hand" unit="units">
            {shipment.onHandUnits.toLocaleString("en-US")}
          </MapProperty>
          <MapProperty label="Stock runs out">{formatDay(stockoutDay)}</MapProperty>
          <MapProperty label="Stockout cost" unit="a day">
            {formatDollars(shipment.stockoutCostPerDay)}
          </MapProperty>
        </MapPropertyList>
        {aboard.length > 0 ? (
          <div>
            <p className="text-body-sm text-fg-muted">Also on {vessel.name}</p>
            <ObjectList>
              {aboard.map(({ id, part, current: plan }) => (
                <ObjectRow key={id} title={part} detail={id} trailing={plan.gapDays > 0 ? `${plan.gapDays.toFixed(1)} d short` : "On time"} onClick={() => onSelect(id)} />
              ))}
            </ObjectList>
          </div>
        ) : null}
      </WorkspaceSection>
      <WorkspaceSection title="Compare recovery">
        {isRecovered ? (
          <WorkspaceNote>
            {current.label} is in place. Stock arrives on {formatDay(current.arrivalDay).toLowerCase()}.
          </WorkspaceNote>
        ) : (
          <ActionForm
            target={option.id === "reroute" ? "transport management" : "ERP purchasing"}
            submitLabel="Submit change"
            checks={getRecoveryChecks(option)}
            onSubmit={() => onSubmit({ shipment, recovery: option })}
          >
            <ObjectList>
              {recoveries.map(({ id, label, arrivalDay, gapDays, totalCost, blocker }) => (
                <ObjectRow
                  key={id}
                  title={label}
                  detail={blocker ?? `${formatDay(arrivalDay)}, ${gapDays > 0 ? `${gapDays.toFixed(1)} days short` : "in time"}`}
                  trailing={formatDollars(totalCost)}
                  selected={id === option.id}
                  onClick={() => onOptionChange(id)}
                />
              ))}
            </ObjectList>
            {option.id === "reroute" && aboard.length > 0 ? (
              <WorkspaceNote>This moves the whole ship, including {aboard.map(({ id }) => id).join(", ")}.</WorkspaceNote>
            ) : null}
          </ActionForm>
        )}
      </WorkspaceSection>
      <WorkspaceSection title="Activity">
        <ActivityLog entries={entries} />
      </WorkspaceSection>
    </WorkspacePanel>
  );
}
