"use client";

import { Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { MapLegend, MapLegendItem, MapTimeline, isLineInRing, useMapPlayback, type MapCoordinates } from "@splitscale/ferrite-map";
import { DispatchPanel } from "@/components/grid-storm-response/dispatch-panel";
import { StormMap } from "@/components/grid-storm-response/storm-map";
import { LayerPanel } from "@/components/shared/layer-panel";
import { ObjectList } from "@/components/shared/object-list";
import { ObjectRow } from "@/components/shared/object-row";
import { Stat } from "@/components/shared/stat";
import { StatusDot } from "@/components/shared/status-dot";
import { Workspace, WorkspaceBody, WorkspaceFigures, WorkspaceFooter, WorkspaceHeader, WorkspaceSection } from "@/components/shared/workspace";
import { useActivityLog } from "@/hooks/use-activity-log";
import { useToggleSet } from "@/hooks/use-toggle-set";
import { FEEDERS, GUST_BANDS, RISK_TIERS, STORM_HOURS, SUBSTATIONS } from "@/lib/constants/grid-storm-response";
import { assessFeeders, buildFeeder, formatClock, getExposure, getGustZones } from "@/lib/helpers/grid-storm-response";
import type { GridLayer, GridLink } from "@/lib/types/grid-storm-response";

const GRID_FEEDERS = FEEDERS.map(buildFeeder);
const FIRST_HOUR = 8;
const FIRST_CIRCUITS = ["THO-01", "SEF-01"];

export function GridStormResponse() {
  const playback = useMapPlayback({ min: STORM_HOURS.start, max: STORM_HOURS.end, step: STORM_HOURS.step, initial: FIRST_HOUR });
  const layers = useToggleSet<GridLayer>(["storm", "feeders", "substations"]);
  const selection = useToggleSet<string>(FIRST_CIRCUITS);
  const links = useToggleSet<GridLink>(["spans", "facilities"]);
  const log = useActivityLog({ prefix: "WO", firstNumber: 58_210 });
  const [clearedSpanIds, setClearedSpanIds] = useState<ReadonlySet<string>>(new Set());
  const feeders = useMemo(() => assessFeeders({ feeders: GRID_FEEDERS, clearedSpanIds }), [clearedSpanIds]);
  const gustZones = useMemo(() => getGustZones(playback.value), [playback.value]);
  const selected = feeders.filter(({ id }) => selection.values.has(id));
  const exposure = getExposure(selected.length > 0 ? selected : feeders);

  const selectInside = (ring: readonly MapCoordinates[]) =>
    selection.replace(new Set(feeders.filter(({ coordinates }) => isLineInRing(coordinates, ring)).map(({ id }) => id)));
  const dispatch = ({ spanIds, crews }: { spanIds: readonly string[]; crews: number }) => {
    setClearedSpanIds((current) => new Set([...current, ...spanIds]));
    log.record({ title: `${crews} crews to trim ${spanIds.length} spans`, target: "work management" });
  };

  return (
    <Workspace>
      <WorkspaceHeader icon={<Zap />} title="Grid storm response" description="Which circuits will trees take out, and can crews trim them first?">
        <WorkspaceFigures aria-label={selected.length > 0 ? "Selected circuits" : "All circuits"}>
          <Stat label={selected.length > 0 ? "Circuits selected" : "Circuits"}>{selected.length || feeders.length}</Stat>
          <Stat label="Customers">{exposure.customers.toLocaleString("en-US")}</Stat>
          <Stat label="Expected customer minutes">{Math.round(exposure.customerMinutes).toLocaleString("en-US")}</Stat>
          <Stat label="SAIDI impact">{exposure.saidiMinutes.toFixed(1)} min</Stat>
        </WorkspaceFigures>
      </WorkspaceHeader>
      <WorkspaceBody>
        <LayerPanel<GridLayer>
          visible={layers.values}
          onToggle={layers.toggle}
          layers={[
            {
              id: "storm",
              label: "Storm forecast",
              legend: (
                <MapLegend>
                  {GUST_BANDS.map(({ id, label, intent }) => (
                    <MapLegendItem key={id} intent={intent}>
                      {label}
                    </MapLegendItem>
                  ))}
                </MapLegend>
              ),
            },
            {
              id: "feeders",
              label: "Circuits by risk",
              count: feeders.length,
              legend: (
                <MapLegend>
                  {Object.values(RISK_TIERS).map(({ label, intent, range }) => (
                    <MapLegendItem key={label} intent={intent} shape="line">
                      {label}, {range}
                    </MapLegendItem>
                  ))}
                </MapLegend>
              ),
            },
            { id: "substations", label: "Substations", count: SUBSTATIONS.length },
          ]}
        >
          <WorkspaceSection title="Circuits">
            <ObjectList>
            {feeders.map(({ id, score, tier, customers }) => (
              <ObjectRow
                key={id}
                icon={<StatusDot intent={RISK_TIERS[tier].intent} />}
                title={id}
                detail={`${customers.toLocaleString("en-US")} customers`}
                trailing={score}
                selected={selection.values.has(id)}
                onClick={() => selection.toggle(id)}
              />
            ))}
            </ObjectList>
          </WorkspaceSection>
        </LayerPanel>
        <StormMap
          feeders={feeders}
          selected={selected}
          clearedSpanIds={clearedSpanIds}
          gustZones={gustZones}
          layers={layers.values}
          links={links.values}
          onToggleFeeder={selection.toggle}
          onSelectInside={selectInside}
          onClear={() => selection.replace(new Set())}
        />
        <DispatchPanel
          selected={selected}
          hour={playback.value}
          links={links.values}
          entries={log.entries}
          onToggleLink={links.toggle}
          onDispatch={dispatch}
        />
      </WorkspaceBody>
      <WorkspaceFooter>
        <MapTimeline
          value={playback.value}
          min={STORM_HOURS.start}
          max={STORM_HOURS.end}
          step={STORM_HOURS.step}
          onValueChange={playback.setValue}
          formatValue={formatClock}
          isPlaying={playback.isPlaying}
          onPlayToggle={playback.toggle}
        />
      </WorkspaceFooter>
    </Workspace>
  );
}
