'use client';

import { Button } from '@splitscale/ferrite';
import { MapPopup } from '@splitscale/ferrite-map';
import { useState } from 'react';
import { MapDemo } from '@/components/map-demo';
import { CITY_VIEW } from '@/lib/constants/map-demo';

export function MapPopupDemo() {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <MapDemo {...CITY_VIEW}>
      {isOpen ? (
        <MapPopup longitude={-73.98} latitude={40.75} closeButton closeOnClick={false} onClose={() => setIsOpen(false)}>
          <p className="font-medium">Manhattan</p>
          <p className="text-fg-muted">A popup that is not tied to a marker.</p>
        </MapPopup>
      ) : (
        <Button className="absolute top-2 left-2" onClick={() => setIsOpen(true)}>
          Open popup
        </Button>
      )}
    </MapDemo>
  );
}
