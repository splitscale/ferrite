import type { SlideOrigin } from "@/registry/ferrite/lib/types/panel-stack";

export function resolveOrigin({ previous, current }: { previous: number; current: number }): SlideOrigin {
  if (current === previous) return "none";
  return current > previous ? "right" : "left";
}

export const MIN_STACK_SIZE = 1;
export const BACK_LABEL = "Back";
