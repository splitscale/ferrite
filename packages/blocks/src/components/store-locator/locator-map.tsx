"use client";

import { Store as StoreIcon } from "lucide-react";
import { SidebarTrigger } from "@splitscale/ferrite";
import { Map, MapControls, MapMarker, MarkerContent, MarkerTooltip } from "@splitscale/ferrite-map";
import { MapPin } from "@/components/shared/map-pin";
import { SelectedStorePopup } from "@/components/store-locator/selected-store-popup";
import { STORE_VIEW } from "@/lib/constants/store-locator";
import type { Store } from "@/lib/types/store-locator";

export type LocatorMapProps = {
  stores: readonly Store[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

export function LocatorMap({ stores, selectedId, onSelect }: LocatorMapProps) {
  const selected = stores.find(({ id }) => id === selectedId);

  return (
    <div className="relative h-svh">
      <SidebarTrigger variant="default" className="absolute top-2 left-2 z-10" />
      <Map {...STORE_VIEW}>
        <MapControls showFullscreen showCompass />
        {stores.map((store) => (
          <MapMarker key={store.id} longitude={store.longitude} latitude={store.latitude} onClick={() => onSelect(store.id)}>
            <MarkerContent>
              <MapPin intent={store.id === selectedId ? "primary" : "none"}>
                <StoreIcon />
              </MapPin>
            </MarkerContent>
            <MarkerTooltip>{store.name}</MarkerTooltip>
          </MapMarker>
        ))}
        {selected ? <SelectedStorePopup key={selected.id} store={selected} onClose={() => onSelect(null)} /> : null}
      </Map>
    </div>
  );
}
