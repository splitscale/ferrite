"use client";

import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@splitscale/ferrite";
import { StoreDetails, StoreStatus } from "@/components/store-locator/store-details";
import type { Store } from "@/lib/types/store-locator";

export type StoreListProps = {
  stores: readonly Store[];
  query: string;
  onQueryChange: (query: string) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function StoreList({ stores, query, onQueryChange, selectedId, onSelect }: StoreListProps) {
  const selectedRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <Sidebar>
      <SidebarHeader className="p-3">
        <div>
          <h2 className="text-title font-semibold">Find a store</h2>
          <p className="text-body-sm text-fg-muted">
            {stores.length} {stores.length === 1 ? "location" : "locations"} near you
          </p>
        </div>
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search name or address"
            aria-label="Search stores"
          />
        </InputGroup>
      </SidebarHeader>
      <SidebarSeparator className="mx-0" />
      <SidebarContent>
        {stores.length === 0 ? (
          <p className="p-6 text-center text-body text-fg-muted">No stores match your search.</p>
        ) : (
          <SidebarGroup>
            <SidebarMenu>
              {stores.map((store) => (
                <SidebarMenuItem key={store.id} ref={store.id === selectedId ? selectedRef : undefined}>
                  <SidebarMenuButton
                    isActive={store.id === selectedId}
                    aria-current={store.id === selectedId}
                    onClick={() => onSelect(store.id)}
                    className="h-auto flex-col items-stretch gap-1.5 py-2"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-medium">{store.name}</span>
                      <StoreStatus openNow={store.openNow} />
                    </span>
                    <StoreDetails store={store} />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
