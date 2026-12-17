"use client";

import { Building2, MapPinPlus, Store } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Map,
  MapControls,
  MapMarker,
  MapObjectCard,
  MapObjectCardContent,
  MapObjectCardHeader,
  MapPin,
  MapProperty,
  MapPropertyList,
  MapScale,
  MapZones,
  MarkerContent,
  MarkerTooltip,
} from "@splitscale/ferrite-map";
import { WorkspaceMap } from "@/components/shared/workspace";
import { COMPETITORS, SITE_VIEW } from "@/lib/constants/site-selection";
import { formatMillions, formatPercent, getCellPaint, type getStoreSales } from "@/lib/helpers/site-selection";
import type { CapturedCell, CellMeasure, SiteForecast, SiteLayer } from "@/lib/types/site-selection";

export type TradeAreaMapProps = {
  forecast: SiteForecast;
  forecasts: readonly SiteForecast[];
  storeSales: ReturnType<typeof getStoreSales>;
  measure: CellMeasure;
  layers: ReadonlySet<SiteLayer>;
  onSelect: (id: string) => void;
};

export function TradeAreaMap({ forecast, forecasts, storeSales, measure, layers, onSelect }: TradeAreaMapProps) {
  const [cell, setCell] = useState<CapturedCell | null>(null);
  const paint = useMemo(() => getCellPaint(measure), [measure]);
  const { candidate } = forecast;

  return (
    <WorkspaceMap>
      <Map {...SITE_VIEW}>
        {layers.has("demand") ? <MapZones<CapturedCell> data={forecast.cells} color="var(--frte-border)" fillPaint={paint} onHover={setCell} /> : null}
        {layers.has("stores")
          ? storeSales.map(({ store, sales, salesPerSqFt }) => {
              const lost = forecast.transfers.find((transfer) => transfer.store.id === store.id)?.lost ?? 0;
              return (
                <MapMarker key={store.id} longitude={store.longitude} latitude={store.latitude}>
                  <MarkerContent className="cursor-default">
                    <MapPin intent="success">
                      <Store />
                    </MapPin>
                  </MarkerContent>
                  <MarkerTooltip>
                    <p className="font-medium">{store.name}</p>
                    <p className="text-fg-muted">
                      {formatMillions(sales)} a year, ${Math.round(salesPerSqFt)} per sq ft. Loses {formatMillions(lost)}.
                    </p>
                  </MarkerTooltip>
                </MapMarker>
              );
            })
          : null}
        {layers.has("competitors")
          ? COMPETITORS.map(({ id, name, areaSqFt, longitude, latitude }) => (
              <MapMarker key={id} longitude={longitude} latitude={latitude}>
                <MarkerContent className="cursor-default">
                  <MapPin size="sm">
                    <Building2 />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>
                  {name}, {areaSqFt.toLocaleString("en-US")} sq ft
                </MarkerTooltip>
              </MapMarker>
            ))
          : null}
        {layers.has("candidates")
          ? forecasts.map(({ candidate: { id, name, longitude, latitude } }) => (
              <MapMarker key={id} longitude={longitude} latitude={latitude} onClick={() => onSelect(id)}>
                <MarkerContent>
                  <MapPin intent="warning" selected={id === candidate.id}>
                    <MapPinPlus />
                  </MapPin>
                </MarkerContent>
                <MarkerTooltip>{name}</MarkerTooltip>
              </MapMarker>
            ))
          : null}
        <MapObjectCard longitude={candidate.longitude} latitude={candidate.latitude} offset={[0, -36]}>
          <MapObjectCardHeader>{candidate.name}</MapObjectCardHeader>
          <MapObjectCardContent>
            <MapPropertyList>
              <MapProperty label="Area" unit="sq ft">
                {candidate.areaSqFt.toLocaleString("en-US")}
              </MapProperty>
              <MapProperty label="Sales" unit="per sq ft">
                ${Math.round(forecast.salesPerSqFt)}
              </MapProperty>
            </MapPropertyList>
          </MapObjectCardContent>
        </MapObjectCard>
        <MapControls />
        <MapScale unit="imperial" />
      </Map>
      {cell ? (
        <div className="pointer-events-none absolute top-2 left-2 z-10 w-56 rounded-sm border border-border-strong bg-surface-raised px-2 py-1">
          <p className="font-mono text-2xs text-fg-muted">{cell.id}</p>
          <MapPropertyList>
            <MapProperty label="Households">{cell.households.toLocaleString("en-US")}</MapProperty>
            <MapProperty label="Median income">${cell.medianIncome.toLocaleString("en-US")}</MapProperty>
            <MapProperty label="Category spend">{formatMillions(cell.demand)}</MapProperty>
            <MapProperty label="Share won">{formatPercent(cell.share)}</MapProperty>
          </MapPropertyList>
        </div>
      ) : null}
    </WorkspaceMap>
  );
}
