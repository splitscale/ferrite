import type { MapArcDatum, MapLinePaint } from "@splitscale/ferrite-map";
import { DELAYED_COLOR, ROUTE_MODES } from "@/lib/constants/logistics-network";
import type { LogisticsHub, LogisticsRoute, NetworkFilter, RouteMode, RouteStatus } from "@/lib/types/logistics-network";

export const ROUTE_PAINT: MapLinePaint = {
  "line-color": [
    "case",
    ["==", ["get", "status"], "delayed"],
    DELAYED_COLOR,
    ["==", ["get", "mode"], "air"],
    ROUTE_MODES.air.color,
    ROUTE_MODES.ground.color,
  ],
};

interface Network {
  readonly hubs: readonly LogisticsHub[];
  readonly routes: readonly LogisticsRoute[];
}

export function filterNetwork({ hubs, routes, hidden }: Network & { hidden: ReadonlySet<NetworkFilter> }) {
  const visibleHubs = hubs.filter(({ region }) => !hidden.has(region));
  const hubIds = new Set(visibleHubs.map(({ id }) => id));
  const visibleRoutes = routes.filter(
    ({ from, to, mode, status }) => !hidden.has(mode) && !hidden.has(status) && hubIds.has(from) && hubIds.has(to),
  );
  return { visibleHubs, visibleRoutes };
}

export function toRouteArcs({ hubs, routes }: Network): (MapArcDatum & { mode: RouteMode; status: RouteStatus })[] {
  const hubById = new Map(hubs.map((hub) => [hub.id, hub]));
  return routes.flatMap(({ from, to, mode, status }) => {
    const start = hubById.get(from);
    const end = hubById.get(to);
    if (!start || !end) return [];
    return [
      {
        id: `${from}-${to}`,
        from: [start.longitude, start.latitude],
        to: [end.longitude, end.latitude],
        mode,
        status,
      },
    ];
  });
}

export function sumShipments(routes: readonly LogisticsRoute[]): number {
  return routes.reduce((total, { shipments }) => total + shipments, 0);
}
