"use client";

import { useMemo, useState } from "react";
import { SidebarInset, SidebarProvider } from "@splitscale/ferrite";
import { FilterSidebar } from "@/components/logistics-network/filter-sidebar";
import { NetworkMap } from "@/components/logistics-network/network-map";
import { HUBS, ROUTES } from "@/lib/constants/logistics-network";
import { filterNetwork } from "@/lib/helpers/logistics-network";
import type { NetworkFilter } from "@/lib/types/logistics-network";

const NOTHING_HIDDEN: ReadonlySet<NetworkFilter> = new Set();

export function LogisticsNetwork() {
  const [hidden, setHidden] = useState(NOTHING_HIDDEN);
  const { visibleHubs, visibleRoutes } = useMemo(() => filterNetwork({ hubs: HUBS, routes: ROUTES, hidden }), [hidden]);
  const toggle = (filter: NetworkFilter) =>
    setHidden((current) => {
      const next = new Set(current);
      if (!next.delete(filter)) next.add(filter);
      return next;
    });

  return (
    <SidebarProvider>
      <FilterSidebar hubs={HUBS} routes={ROUTES} visibleRoutes={visibleRoutes} hidden={hidden} onToggle={toggle} />
      <SidebarInset>
        <NetworkMap hubs={visibleHubs} routes={visibleRoutes} />
      </SidebarInset>
    </SidebarProvider>
  );
}
