"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { SidebarInset, SidebarProvider } from "@splitscale/ferrite";
import { LocatorMap } from "@/components/store-locator/locator-map";
import { StoreList } from "@/components/store-locator/store-list";
import { STORES } from "@/lib/constants/store-locator";
import { filterStores } from "@/lib/helpers/store-locator";

const SIDEBAR_STYLE = { "--sidebar-width": "20rem" } as CSSProperties;

export function StoreLocator() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(STORES[0]?.id ?? null);
  const stores = useMemo(() => filterStores({ stores: STORES, query }), [query]);

  return (
    <SidebarProvider style={SIDEBAR_STYLE}>
      <StoreList stores={stores} query={query} onQueryChange={setQuery} selectedId={selectedId} onSelect={setSelectedId} />
      <SidebarInset>
        <LocatorMap stores={stores} selectedId={selectedId} onSelect={setSelectedId} />
      </SidebarInset>
    </SidebarProvider>
  );
}
