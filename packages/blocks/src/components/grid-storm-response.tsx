"use client";

import { Zap } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { MapTimeline, isLineInRing, useMapPlayback, type MapCoordinates } from "@splitscale/ferrite-map";
import { GridLeftPanel } from "@/components/grid-storm-response/grid-left-panel";
import { GridMap } from "@/components/grid-storm-response/grid-map";
import { GridSelectionPanel } from "@/components/grid-storm-response/grid-selection-panel";
import { Console, ConsoleFigure, ConsoleHeader, ConsoleMap, ConsoleTimeline } from "@/components/shared/console";
import { useHistogramFilter } from "@/hooks/use-histogram-filter";
import { useToggleSet } from "@/hooks/use-toggle-set";
import { RISK_TIERS, STORM_HOURS } from "@/lib/constants/grid-storm-response";
import { assessLines, formatStandDown, formatStormTime, formatTick, getExposure, getFinishedSpanIds, getGustCells, getStandDownHour, planCrews } from "@/lib/helpers/grid-storm-response";
import type { AssessedLine, GridLayer, WorkOrder } from "@/lib/types/grid-storm-response";

const FIRST_HOUR = 0;
const FIRST_ORDER = 58_210;
const readLine = (line: AssessedLine, property: string) => (property === "kv" ? `${line.kv}` : RISK_TIERS[line.tier].label);

export function GridStormResponse() {
  const playback = useMapPlayback({ min: STORM_HOURS.start, max: STORM_HOURS.end, step: STORM_HOURS.step, initial: FIRST_HOUR });
  const layers = useToggleSet<GridLayer>(["lines", "spans", "substations", "gusts"]);
  const selection = useToggleSet<string>([]);
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const hour = playback.value;
  const trimmed = useMemo(() => getFinishedSpanIds({ orders, hour }), [orders, hour]);
  const planned = useMemo(() => new Set(orders.flatMap(({ spanIds }) => spanIds)), [orders]);
  const lines = useMemo(() => assessLines(trimmed), [trimmed]);
  const histogram = useHistogramFilter({ items: lines, read: readLine });
  const gustCells = useMemo(() => getGustCells(playback.value), [playback.value]);
  const selected = lines.filter(({ id }) => selection.values.has(id));
  const exposure = getExposure(lines);

  const selectInside = useCallback(
    (ring: readonly MapCoordinates[]) =>
      selection.replace(new Set(histogram.visible.filter(({ coordinates }) => isLineInRing(coordinates, ring)).map(({ id }) => id))),
    [histogram.visible, selection],
  );
  const dispatch = ({ spanIds, crews }: { spanIds: string[]; crews: number }) => {
    const { finishHour } = planCrews({ spanCount: spanIds.length, crews, startHour: hour });
    setOrders((current) => [...current, { reference: `WO-${FIRST_ORDER + current.length}`, spanIds, crews, hour, finishHour }]);
  };

  return (
    <Console>
      <ConsoleHeader icon={<Zap />} title="Transmission storm readiness">
        <ConsoleFigure label="Lines at risk">{lines.filter(({ tier }) => tier !== "normal").length}</ConsoleFigure>
        <ConsoleFigure label="Customers behind them">{exposure.customers.toLocaleString("en-US")}</ConsoleFigure>
        <ConsoleFigure label="Risk-weighted SAIDI">{exposure.saidiMinutes.toFixed(1)} min</ConsoleFigure>
        <ConsoleFigure label="Crews stand down">{formatStandDown(getStandDownHour({ lines, from: hour }))}</ConsoleFigure>
      </ConsoleHeader>
      <ConsoleMap>
        <GridMap
          lines={histogram.visible}
          selected={selected}
          trimmed={trimmed}
          planned={planned}
          gustCells={gustCells}
          layers={layers.values}
          onToggleLine={selection.toggle}
          onSelectInside={selectInside}
          onClear={() => selection.replace(new Set())}
          onSelectMany={(ids) => selection.replace(new Set(ids))}
        />
        <GridLeftPanel lines={lines} visible={histogram.visible.length} layers={layers} histogram={histogram} onSelectPicks={(ids) => selection.replace(new Set(ids))} />
        <GridSelectionPanel
          selected={selected}
          orders={orders}
          hour={hour}
          onDispatch={dispatch}
          onClear={() => selection.replace(new Set())}
          onSelect={(id) => selection.replace(new Set([id]))}
        />
      </ConsoleMap>
      <ConsoleTimeline>
        <MapTimeline
          value={hour}
          min={STORM_HOURS.start}
          max={STORM_HOURS.end}
          step={STORM_HOURS.step}
          tickEvery={STORM_HOURS.tickEvery}
          onValueChange={playback.setValue}
          formatValue={formatStormTime}
          formatTick={formatTick}
          isPlaying={playback.isPlaying}
          onPlayToggle={playback.toggle}
          events={orders.map(({ reference, hour }) => ({ time: hour, label: reference, intent: "primary" }))}
        />
      </ConsoleTimeline>
    </Console>
  );
}
