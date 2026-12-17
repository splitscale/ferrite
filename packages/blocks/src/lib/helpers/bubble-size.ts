import { BUBBLE_GROWTH_PX, BUBBLE_MIN_PX } from "@/lib/constants/analytics-card";

export function getBubbleSize(visitors: number): number {
  return Math.round(BUBBLE_MIN_PX + Math.sqrt(visitors) * BUBBLE_GROWTH_PX);
}
