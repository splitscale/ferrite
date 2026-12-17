import { MapPin, Network, Plane, Truck } from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarSeparator } from "@splitscale/ferrite";
import { FilterGroup } from "@/components/logistics-network/filter-group";
import { Stat, StatList } from "@/components/shared/stat";
import { StatusDot } from "@/components/shared/status-dot";
import { HUB_REGIONS, ROUTE_MODES, ROUTE_STATUSES } from "@/lib/constants/logistics-network";
import { sumShipments } from "@/lib/helpers/logistics-network";
import type {
  HubRegion,
  LogisticsHub,
  LogisticsRoute,
  NetworkFilter,
  RouteMode,
  RouteStatus,
} from "@/lib/types/logistics-network";

const MODE_ICONS = { air: Plane, ground: Truck } as const;

export type FilterSidebarProps = {
  hubs: readonly LogisticsHub[];
  routes: readonly LogisticsRoute[];
  visibleRoutes: readonly LogisticsRoute[];
  hidden: ReadonlySet<NetworkFilter>;
  onToggle: (filter: NetworkFilter) => void;
};

export function FilterSidebar({ hubs, routes, visibleRoutes, hidden, onToggle }: FilterSidebarProps) {
  const shipments = sumShipments(visibleRoutes);
  const onTime = sumShipments(visibleRoutes.filter(({ status }) => status === "active"));
  const onTimePercent = shipments === 0 ? 0 : Math.round((onTime / shipments) * 100);

  return (
    <Sidebar>
      <SidebarHeader className="flex-row items-center p-3">
        <Network className="size-4 text-fg-muted" />
        <div>
          <h2 className="text-body-lg font-medium">Logistics network</h2>
          <p className="text-body-sm text-fg-muted">Domestic routes</p>
        </div>
      </SidebarHeader>
      <SidebarSeparator className="mx-0" />
      <SidebarContent>
        <SidebarGroup className="gap-2 p-3">
          <StatList>
            <Stat label="Shipments">{shipments.toLocaleString("en-US")}</Stat>
            <Stat label="On time">{onTimePercent}%</Stat>
          </StatList>
          <div aria-hidden className="flex h-1 bg-surface-active">
            <span className="bg-success" style={{ flexGrow: onTime }} />
            <span className="bg-warning" style={{ flexGrow: shipments - onTime }} />
          </div>
        </SidebarGroup>
        <FilterGroup<RouteMode>
          label="Transport mode"
          hidden={hidden}
          onToggle={onToggle}
          options={(Object.keys(ROUTE_MODES) as RouteMode[]).map((mode) => {
            const Icon = MODE_ICONS[mode];
            const count = routes.filter((route) => route.mode === mode).length;
            return { value: mode, label: ROUTE_MODES[mode].label, count, icon: <Icon /> };
          })}
        />
        <FilterGroup<RouteStatus>
          label="Status"
          hidden={hidden}
          onToggle={onToggle}
          options={(Object.keys(ROUTE_STATUSES) as RouteStatus[]).map((status) => ({
            value: status,
            label: ROUTE_STATUSES[status].label,
            count: routes.filter((route) => route.status === status).length,
            icon: <StatusDot intent={ROUTE_STATUSES[status].intent} className="mx-1" />,
          }))}
        />
        <FilterGroup<HubRegion>
          label="Region"
          hidden={hidden}
          onToggle={onToggle}
          options={(Object.keys(HUB_REGIONS) as HubRegion[]).map((region) => ({
            value: region,
            label: HUB_REGIONS[region],
            count: hubs.filter((hub) => hub.region === region).length,
            icon: <MapPin />,
          }))}
        />
      </SidebarContent>
    </Sidebar>
  );
}
