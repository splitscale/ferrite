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
};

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
  className,
  ...props
}: MapTimelineProps) {
  return (
    <div data-slot="map-timeline" className={cn("flex items-center gap-3 text-body-sm text-fg", className)} {...props}>
      <Button size="icon" aria-label={isPlaying ? "Pause" : "Play"} onClick={onPlayToggle}>
        {isPlaying ? <Pause /> : <Play />}
      </Button>
      <div className="min-w-0 flex-1">
        <div className="relative mx-2 h-2">
          {events.map(({ time, label, intent = "none" }) => (
            <span
              key={`${time}-${label}`}
              title={`${formatValue(time)}: ${label}`}
              className={cn("absolute top-0 h-2 w-0.5 -translate-x-1/2", INTENT_BACKGROUND[intent])}
              style={{ left: `${((time - min) / (max - min)) * 100}%` }}
            />
          ))}
        </div>
        <Slider aria-label="Time" value={value} min={min} max={max} step={step} onValueChange={(next) => onValueChange(Number(next))} />
        <div className="flex justify-between text-2xs text-fg-muted tabular-nums">
          <span>{formatValue(min)}</span>
          <span>{formatValue(max)}</span>
        </div>
      </div>
      <span className="min-w-20 text-right font-medium tabular-nums">{formatValue(value)}</span>
    </div>
  );
}
