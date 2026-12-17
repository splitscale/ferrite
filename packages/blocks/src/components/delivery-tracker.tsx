"use client";

import { DeliveryMap } from "@/components/delivery-tracker/delivery-map";
import { OrderPanel } from "@/components/delivery-tracker/order-panel";
import { DELIVERY_PROGRESS, DELIVERY_ROUTE } from "@/lib/constants/delivery-tracker";
import { formatDistance, formatDuration } from "@/lib/helpers/delivery-tracker";

const REMAINING = 1 - DELIVERY_PROGRESS;

export function DeliveryTracker() {
  const remainingTime = formatDuration(DELIVERY_ROUTE.durationSeconds * REMAINING);
  const remainingDistance = formatDistance(DELIVERY_ROUTE.distanceMeters * REMAINING);

  return (
    <div className="flex h-dvh flex-col-reverse bg-surface text-fg md:flex-row">
      <OrderPanel remainingTime={remainingTime} remainingDistance={remainingDistance} />
      <div className="min-h-0 min-w-0 flex-1">
        <DeliveryMap remainingTime={remainingTime} />
      </div>
    </div>
  );
}
