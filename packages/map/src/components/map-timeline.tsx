"use client";

import { Pause, Play } from "lucide-react";
import type { ComponentProps } from "react";
import { Button, Slider, cn } from "@splitscale/ferrite";
import { INTENT_BACKGROUND } from "@/lib/constants/map-styles";

export type MapTimelineEvent = { time: number; label: string; intent?: keyof typeof INTENT_BACKGROUND };

export type MapTimelineProps = Omit<ComponentProps<"div">, "onChange"> & {
  value: number;
  min: number;
  max: number;
  step: number;
  onValueChange: (value: number) => void;
  formatValue: (value: number) => string;
  isPlaying: boolean;
  onPlayToggle: () => void;
  events?: readonly MapTimelineEvent[];
  tickEvery?: number;
  formatTick?: (value: number) => string;
};

const toPercent = ({ time, min, max }: { time: number; min: number; max: number }) => `${((time - min) / (max - min)) * 100}%`;

export function MapTimeline({
  value,
  min,
  max,
  step,
  onValueChange,
  formatValue,
  isPlaying,
  onPlayToggle,
  events = [],
  tickEvery,
  formatTick = formatValue,
  className,
  ...props
}: MapTimelineProps) {
  const ticks = tickEvery ? Array.from({ length: Math.floor((max - min) / tickEvery) + 1 }, (_, index) => min + index * tickEvery) : [];
  return (
    <div data-slot="map-timeline" className={cn("flex items-center gap-3 text-body-sm text-fg", className)} {...props}>
      <span className="min-w-24 font-medium tabular-nums">{formatValue(value)}</span>
      <Button size="icon" aria-label={isPlaying ? "Pause" : "Play"} onClick={onPlayToggle}>
        {isPlaying ? <Pause /> : <Play />}
      </Button>
      <div className="relative min-w-0 flex-1 pt-3 pb-4">
        <div aria-hidden className="pointer-events-none absolute inset-x-2 top-0 bottom-0">
          {ticks.map((time) => (
            <span key={time} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: toPercent({ time, min, max }) }}>
              <span className="text-2xs text-fg-muted tabular-nums">{formatTick(time)}</span>
            </span>
          ))}
          {events.map(({ time, label, intent = "none" }) => (
            <span
              key={`${time}-${label}`}
              title={`${formatValue(time)}: ${label}`}
              className={cn("absolute bottom-1 h-2 w-0.5 -translate-x-1/2", INTENT_BACKGROUND[intent])}
              style={{ left: toPercent({ time, min, max }) }}
            />
          ))}
        </div>
        <Slider aria-label="Time" value={value} min={min} max={max} step={step} onValueChange={(next) => onValueChange(Number(next))} />
      </div>
    </div>
  );
}
