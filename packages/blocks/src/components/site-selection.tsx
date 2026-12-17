"use client";

import { Store as StoreIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { MapLegendRamp } from "@splitscale/ferrite-map";
import { SelectField } from "@/components/shared/form-fields";
import { LayerPanel } from "@/components/shared/layer-panel";
import { ObjectList } from "@/components/shared/object-list";
import { ObjectRow } from "@/components/shared/object-row";
import { Stat } from "@/components/shared/stat";
import { StatusDot } from "@/components/shared/status-dot";
import { Workspace, WorkspaceBody, WorkspaceFigures, WorkspaceHeader, WorkspaceSection } from "@/components/shared/workspace";
import { LeasePanel } from "@/components/site-selection/lease-panel";
import { TradeAreaMap } from "@/components/site-selection/trade-area-map";
import { useActivityLog } from "@/hooks/use-activity-log";
import { useToggleSet } from "@/hooks/use-toggle-set";
import { CANDIDATES, CELL_MEASURES, COMPETITORS, DEMAND_RAMP, H3_RESOLUTION, OWN_STORES } from "@/lib/constants/site-selection";
import { buildDemandCells, forecastSite, formatMillions, formatPayback, formatPercent, getLeaseChecks, getStoreSales } from "@/lib/helpers/site-selection";
import type { CellMeasure, SiteLayer } from "@/lib/types/site-selection";

const MEASURE_OPTIONS = (Object.keys(CELL_MEASURES) as CellMeasure[]).map((value) => ({ value, label: CELL_MEASURES[value].label }));

export function SiteSelection() {
  const layers = useToggleSet<SiteLayer>(["demand", "stores", "competitors", "candidates"]);
  const log = useActivityLog({ prefix: "LSE", firstNumber: 1180 });
  const [measure, setMeasure] = useState<CellMeasure>("demand");
  const [selectedId, setSelectedId] = useState(CANDIDATES[0]?.id);
  const [rents, setRents] = useState<Readonly<Record<string, number>>>({});
  const [approvedIds, setApprovedIds] = useState<ReadonlySet<string>>(new Set());
  const cells = useMemo(buildDemandCells, []);
  const storeSales = useMemo(() => getStoreSales(cells), [cells]);
  const forecasts = useMemo(
    () => CANDIDATES.map((candidate) => forecastSite({ candidate: { ...candidate, rentPerSqFt: rents[candidate.id] ?? candidate.rentPerSqFt }, cells })),
    [cells, rents],
  );
  const selected = forecasts.find(({ candidate }) => candidate.id === selectedId) ?? forecasts[0];
  const { low, high } = CELL_MEASURES[measure];
  if (!selected) return null;
  const { candidate } = selected;

  const approve = () => {
    setApprovedIds((current) => new Set([...current, candidate.id]));
    log.record({ title: `${candidate.name}, ${candidate.leaseYears} years at $${candidate.rentPerSqFt}`, target: "lease management" });
  };

  return (
    <Workspace>
      <WorkspaceHeader icon={<StoreIcon />} title="Site selection" description="Should we sign this lease, or would it only take sales from our own stores?">
        <WorkspaceFigures aria-label={candidate.name}>
          <Stat label="Forecast sales">{formatMillions(selected.sales)}</Stat>
          <Stat label="Net new sales">{formatMillions(selected.netNewSales)}</Stat>
          <Stat label="Cannibalization">{formatPercent(selected.cannibalization)}</Stat>
          <Stat label="Payback">{formatPayback(selected.paybackYears)}</Stat>
        </WorkspaceFigures>
      </WorkspaceHeader>
      <WorkspaceBody>
        <LayerPanel<SiteLayer>
          visible={layers.values}
          onToggle={layers.toggle}
          layers={[
            {
              id: "demand",
              label: `H3 cells, resolution ${H3_RESOLUTION}`,
              count: cells.length,
              legend: (
                <div className="flex flex-col gap-1.5">
                  <SelectField label="Color by" value={measure} options={MEASURE_OPTIONS} onValueChange={setMeasure} />
                  <MapLegendRamp colors={DEMAND_RAMP} low={low} high={high} />
                </div>
              ),
            },
            { id: "stores", label: "Our stores", count: OWN_STORES.length },
            { id: "competitors", label: "Competitors", count: COMPETITORS.length },
            { id: "candidates", label: "Candidate sites", count: CANDIDATES.length },
          ]}
        >
          <WorkspaceSection title="Candidates">
            <ObjectList>
            {forecasts.map((forecast) => {
              const { id, name, rentPerSqFt } = forecast.candidate;
              const isApproved = approvedIds.has(id);
              const passes = getLeaseChecks({ forecast, rentPerSqFt, isApproved: false }).every(({ isMet }) => isMet);
              return (
                <ObjectRow
                  key={id}
                  icon={<StatusDot intent={isApproved ? "primary" : passes ? "success" : "danger"} />}
                  title={name}
                  detail={isApproved ? "Sent to lease management" : passes ? "Meets lease policy" : "Outside lease policy"}
                  trailing={formatPercent(forecast.cannibalization)}
                  selected={id === candidate.id}
                  onClick={() => setSelectedId(id)}
                />
              );
            })}
            </ObjectList>
          </WorkspaceSection>
        </LayerPanel>
        <TradeAreaMap forecast={selected} forecasts={forecasts} storeSales={storeSales} measure={measure} layers={layers.values} onSelect={setSelectedId} />
        <LeasePanel
          forecast={selected}
          isApproved={approvedIds.has(candidate.id)}
          entries={log.entries}
          onRentChange={(rent) => setRents((current) => ({ ...current, [candidate.id]: rent }))}
          onApprove={approve}
        />
      </WorkspaceBody>
    </Workspace>
  );
}
