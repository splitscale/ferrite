"use client";

import { useEffect } from "react";
import { MapPopup, useMap } from "@splitscale/ferrite-map";
import { StoreDetails, StoreStatus } from "@/components/store-locator/store-details";
import { STORE_FOCUS } from "@/lib/constants/store-locator";
import type { Store } from "@/lib/types/store-locator";

export function SelectedStorePopup({ store, onClose }: { store: Store; onClose: () => void }) {
  const { map } = useMap();
  const { longitude, latitude } = store;

  useEffect(() => {
    map?.flyTo({ ...STORE_FOCUS, center: [longitude, latitude] });
  }, [map, longitude, latitude]);

  return (
    <MapPopup
      longitude={longitude}
      latitude={latitude}
      closeButton
      closeOnClick={false}
      focusAfterOpen={false}
      onClose={onClose}
      className="min-w-56"
    >
      <p className="font-medium">{store.name}</p>
      <StoreStatus openNow={store.openNow} className="mt-0.5 mb-2" />
      <StoreDetails store={store} />
    </MapPopup>
  );
}
