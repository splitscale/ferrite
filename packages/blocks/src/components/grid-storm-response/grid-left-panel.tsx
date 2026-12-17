"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@splitscale/ferrite";
import {
  MapHistogram,
  MapHistogramFilter,
  MapLayerItem,
  MapLayerList,
  MapLegend,
  MapLegendItem,
  MapLegendRamp,
  MapLegendTitle,
  MapPanel,
  MapPanelBody,
  MapPanelSection,
} from "@splitscale/ferrite-map";
import { GUST_RAMP, RISK_TIERS } from "@/lib/constants/grid-storm-response";
import { SPANS, SUBSTATIONS } from "@/lib/helpers/grid-storm-response";
import type { useHistogramFilter } from "@/hooks/use-histogram-filter";
import type { useToggleSet } from "@/hooks/use-toggle-set";
import type { AssessedLine, GridLayer } from "@/lib/types/grid-storm-response";

const LAYERS: { id: GridLayer; label: string; count?: number }[] = [
  { id: "lines", label: "Transmission lines" },
  { id: "spans", label: "Spans with trees", count: SPANS.length },
  { id: "substations", label: "Substations", count: SUBSTATIONS.length },
  { id: "gusts", label: "Forecast peak gust" },
];

function getBuckets({ lines, read }: { lines: readonly AssessedLine[]; read: (line: AssessedLine) => string }) {
  const counts = new Map<string, number>();
  lines.forEach((line) => counts.set(read(line), (counts.get(read(line)) ?? 0) + 1));
  return [...counts].map(([value, count]) => ({ value, label: value, count }));
}

export type GridLeftPanelProps = {
  lines: readonly AssessedLine[];
  visible: number;
  layers: ReturnType<typeof useToggleSet<GridLayer>>;
  histogram: ReturnType<typeof useHistogramFilter<AssessedLine>>;
  onSelectPicks: (ids: string[]) => void;
};

export function GridLeftPanel({ lines, visible, layers, histogram, onSelectPicks }: GridLeftPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const picked = histogram.picked;
  const isPicked = (property: string) => (picked?.property === property ? picked.values : new Set<string>());
  const pick = (property: string) => (value: string) => {
    histogram.pick({ property, value });
  };

  return (
    <MapPanel side="left" label="Layers" isOpen={isOpen} onOpenChange={setIsOpen}>
      <Tabs defaultValue="layers" className="min-h-0 gap-0">
        <TabsList className="px-1 pr-8">
          <TabsTrigger value="layers">Layers</TabsTrigger>
          <TabsTrigger value="legend">Legend</TabsTrigger>
          <TabsTrigger value="histogram">Histogram</TabsTrigger>
        </TabsList>
        <TabsContent value="layers" className="min-h-0">
          <MapPanelBody>
            <MapPanelSection title="Objects">
              <MapLayerList>
                {LAYERS.map(({ id, label, count }) => (
                  <MapLayerItem
                    key={id}
                    label={label}
                    count={id === "lines" ? `${visible} of ${lines.length}` : count}
                    visible={layers.values.has(id)}
                    onVisibleChange={() => layers.toggle(id)}
                  />
                ))}
              </MapLayerList>
            </MapPanelSection>
            {histogram.filter ? (
              <MapPanelSection title="Filter">
                <button type="button" className="cursor-pointer text-body-sm text-primary-text hover:underline" onClick={histogram.clearFilter}>
                  {histogram.filter.mode === "to" ? "Showing only" : "Hiding"} {[...histogram.filter.values].join(", ")}. Clear.
                </button>
              </MapPanelSection>
            ) : null}
          </MapPanelBody>
        </TabsContent>
        <TabsContent value="legend" className="min-h-0">
          <MapPanelBody>
            <MapPanelSection title="Transmission lines">
              <MapLegend>
                <MapLegendTitle>Line colored by Vegetation risk</MapLegendTitle>
                {Object.values(RISK_TIERS).map(({ label, color, minScore }) => (
                  <MapLegendItem key={label} shape="line" color={color}>
                    {label}, score {minScore} and up
                  </MapLegendItem>
                ))}
              </MapLegend>
            </MapPanelSection>
            <MapPanelSection title="Spans with trees">
              <MapLegend>
                <MapLegendTitle>Point colored by Clearance</MapLegendTitle>
                <MapLegendItem shape="circle" intent="danger">
                  Under trim threshold
                </MapLegendItem>
                <MapLegendItem shape="circle" intent="primary">
                  Work order in progress
                </MapLegendItem>
                <MapLegendItem shape="circle" intent="none">
                  Clear
                </MapLegendItem>
              </MapLegend>
            </MapPanelSection>
            <MapPanelSection title="Forecast peak gust">
              <MapLegend>
                <MapLegendTitle>H3 cell colored by Gust, km/h</MapLegendTitle>
                <MapLegendRamp colors={GUST_RAMP.map(([, color]) => color)} low={`${GUST_RAMP[0]?.[0]}`} high={`${GUST_RAMP.at(-1)?.[0]}`} />
              </MapLegend>
            </MapPanelSection>
          </MapPanelBody>
        </TabsContent>
        <TabsContent value="histogram" className="min-h-0">
          <MapPanelBody>
            <MapHistogram
              label="Vegetation risk"
              total={lines.length}
              buckets={getBuckets({ lines, read: ({ tier }) => RISK_TIERS[tier].label })}
              selected={isPicked("risk")}
              onSelect={pick("risk")}
            />
            <MapHistogram
              label="Voltage, kV"
              total={lines.length}
              buckets={getBuckets({ lines, read: ({ kv }) => `${kv}` })}
              selected={isPicked("kv")}
              onSelect={pick("kv")}
            />
          </MapPanelBody>
          <MapHistogramFilter
            count={histogram.picks.length}
            onClear={() => onSelectPicks(histogram.picks.map(({ id }) => id))}
            onFilterTo={histogram.filterTo}
            onFilterOut={histogram.filterOut}
          />
        </TabsContent>
      </Tabs>
    </MapPanel>
  );
}
