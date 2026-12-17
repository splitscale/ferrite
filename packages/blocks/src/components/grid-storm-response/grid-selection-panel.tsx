"use client";

import { useState } from "react";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@splitscale/ferrite";
import { MapPanel, MapPanelBody, MapPanelSection, MapProperty, MapPropertyList } from "@splitscale/ferrite-map";
import { ActionForm } from "@/components/shared/action-form";
import { NumberInput } from "@/components/shared/form-fields";
import { ObjectList } from "@/components/shared/object-list";
import { ObjectRow } from "@/components/shared/object-row";
import { StatusDot } from "@/components/shared/status-dot";
import { WorkspaceNote } from "@/components/shared/workspace";
import { CREWS_ON_CALL, HOURS_PER_SPAN, RISK_TIERS } from "@/lib/constants/grid-storm-response";
import { SUBSTATIONS, formatStormTime, getCrewsAvailable, getDispatchChecks, getStandDownHour, planCrews } from "@/lib/helpers/grid-storm-response";
import type { AssessedLine, WorkOrder } from "@/lib/types/grid-storm-response";

const FIRST_CREWS = 4;
const MAX_CREWS = 16;
const TIER_INTENT = { high: "danger", elevated: "warning", normal: "none" } as const;

export type GridSelectionPanelProps = {
  selected: readonly AssessedLine[];
  orders: readonly WorkOrder[];
  hour: number;
  onDispatch: (order: { spanIds: string[]; crews: number }) => void;
  onSelect: (id: string) => void;
  onClear: () => void;
};

export function GridSelectionPanel({ selected, orders, hour, onDispatch, onSelect, onClear }: GridSelectionPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [crews, setCrews] = useState(FIRST_CREWS);
  const planned = new Set(orders.flatMap(({ spanIds }) => spanIds));
  const openSpans = selected.flatMap(({ openSpans: spans }) => spans).filter(({ id }) => !planned.has(id));
  const available = getCrewsAvailable({ orders, hour });
  const substationIds = new Set(selected.flatMap(({ substationIds: ids }) => ids));
  const customers = SUBSTATIONS.filter(({ id }) => substationIds.has(id)).reduce((total, { customers: count }) => total + count, 0);
  const standDownHour = getStandDownHour({ lines: selected, from: hour });
  const { workHours, finishHour } = planCrews({ spanCount: openSpans.length, crews, startHour: hour });
  const [single] = selected.length === 1 ? selected : [];

  return (
    <MapPanel side="right" label="Selection" isOpen={isOpen} onOpenChange={setIsOpen} className="w-80">
      <Tabs defaultValue="properties" className="min-h-0 gap-0">
        <TabsList className="px-1 pl-8">
          <TabsTrigger value="properties">Selection</TabsTrigger>
          <TabsTrigger value="events">
            Work orders <span className="text-fg-muted tabular-nums">{orders.length}</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="properties" className="min-h-0">
          <MapPanelBody>
            {selected.length === 0 ? (
              <MapPanelSection>
                <WorkspaceNote>Click a line, draw an area, or pick values in the histogram.</WorkspaceNote>
              </MapPanelSection>
            ) : (
              <>
                <MapPanelSection
                  title={single ? `Transmission line ${single.id}` : `${selected.length} transmission lines`}
                  action={
                    <Button size="sm" variant="ghost" onClick={onClear}>
                      Clear
                    </Button>
                  }
                >
                  <MapPropertyList>
                    {single ? (
                      <>
                        <MapProperty label="Voltage" unit="kV">
                          {single.kv}
                        </MapProperty>
                        <MapProperty label="Length" unit="km">
                          {single.lengthKm.toFixed(1)}
                        </MapProperty>
                        <MapProperty label="Vegetation risk">
                          {RISK_TIERS[single.tier].label}, {single.score}
                        </MapProperty>
                        <MapProperty label="Peak gust" unit="km/h">
                          {Math.round(single.peakGustKmh)}
                        </MapProperty>
                        <MapProperty label="Tightest clearance" unit="m">
                          {single.tightestM?.toFixed(1) ?? "None under threshold"}
                        </MapProperty>
                      </>
                    ) : null}
                    <MapProperty label="Spans under threshold">{openSpans.length}</MapProperty>
                    <MapProperty label="Substations served">{substationIds.size}</MapProperty>
                    <MapProperty label="Customers behind them">{customers.toLocaleString("en-US")}</MapProperty>
                  </MapPropertyList>
                </MapPanelSection>
                {single ? null : (
                  <MapPanelSection title="Objects">
                    <ObjectList>
                      {selected.slice().sort((first, second) => second.score - first.score).map(({ id, kv, tier, score }) => (
                        <ObjectRow key={id} icon={<StatusDot intent={TIER_INTENT[tier]} />} title={id} detail={`${kv} kV`} trailing={score} onClick={() => onSelect(id)} />
                      ))}
                    </ObjectList>
                  </MapPanelSection>
                )}
                <MapPanelSection title="Action: create trim work orders">
                  <ActionForm
                    target="work management"
                    submitLabel="Create work orders"
                    checks={getDispatchChecks({ spanCount: openSpans.length, crews, available, finishHour, standDownHour })}
                    onSubmit={() => onDispatch({ spanIds: openSpans.map(({ id }) => id), crews })}
                  >
                    <NumberInput label="Crews" value={crews} min={1} max={MAX_CREWS} onValueChange={setCrews} />
                    <WorkspaceNote>
                      {HOURS_PER_SPAN} hours a span plus travel: {workHours} hours from {formatStormTime(hour)}. {available} of {CREWS_ON_CALL} crews free.
                    </WorkspaceNote>
                  </ActionForm>
                </MapPanelSection>
              </>
            )}
          </MapPanelBody>
        </TabsContent>
        <TabsContent value="events" className="min-h-0">
          <MapPanelBody>
            <MapPanelSection>
              {orders.length === 0 ? <WorkspaceNote>No work orders yet.</WorkspaceNote> : null}
              <ol aria-live="polite" className="flex flex-col gap-2">
                {orders.map(({ reference, spanIds, crews: count, hour: at, finishHour: done }) => (
                  <li key={reference} className="text-body-sm">
                    <p className="flex justify-between">
                      <span className="font-medium">{spanIds.length} spans, {count} crews</span>
                      <span className="font-mono text-2xs text-fg-muted">{reference}</span>
                    </p>
                    <p className="text-fg-muted">
                      Sent to work management at {formatStormTime(at)}. {done <= hour ? "Done" : "Due"} {formatStormTime(done)}.
                    </p>
                  </li>
                ))}
              </ol>
            </MapPanelSection>
          </MapPanelBody>
        </TabsContent>
      </Tabs>
    </MapPanel>
  );
}
