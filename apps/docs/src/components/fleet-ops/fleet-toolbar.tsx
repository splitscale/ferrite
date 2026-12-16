'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import { Button, Input, NativeSelect, NativeSelectOption, Slider } from '@splitscale/ferrite';
import { Minus, Pause, Play, Plus, Zap } from 'lucide-react';
import {
  BULK_LABEL,
  BULK_ROWS,
  DEFAULT_RATE,
  FILTER_SCAN_LIMIT,
  MAX_RATE,
  MIN_RATE,
  RATE_STEP,
  SPIKE_FRAMES,
  STATE_FILTER_OPTIONS,
} from '@/lib/constants/fleet';
import { buildFleetFilter } from '@/lib/helpers/fleet-filter';
import { formatCount } from '@/lib/helpers/fleet-hud';
import type { DroneStore, StateFilter, StreamState } from '@/lib/types/fleet';

interface FleetToolbarProps {
  store: DroneStore;
  stream: StreamState;
}

export function FleetToolbar({ store, stream }: FleetToolbarProps) {
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(DEFAULT_RATE);
  const [query, setQuery] = useState('');
  const [state, setState] = useState<StateFilter>('all');

  useEffect(() => {
    store.setFilter(buildFleetFilter({ query, state }), FILTER_SCAN_LIMIT);
  }, [store, query, state]);

  const togglePaused = () => {
    stream.paused = !paused;
    setPaused(!paused);
  };
  const changeRate = (value: number | readonly number[]) => {
    const next = typeof value === 'number' ? value : value[0];
    stream.rate = next;
    setRate(next);
  };
  const changeQuery = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value);
  const changeState = (event: ChangeEvent<HTMLSelectElement>) => setState(event.target.value as StateFilter);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" onClick={togglePaused} className="w-24">
        {paused ? <Play /> : <Pause />}
        {paused ? 'Resume' : 'Pause'}
      </Button>
      <div className="flex w-56 items-center gap-2" title="How many drone rows the stream updates each second.">
        <Slider min={MIN_RATE} max={MAX_RATE} step={RATE_STEP} value={rate} onValueChange={changeRate} aria-label="Updates per second" />
        <span className="w-20 shrink-0 text-right font-mono text-2xs tabular-nums text-fg-muted">{formatCount(rate)}/s</span>
      </div>
      <Button
        size="sm"
        variant="outline"
        intent="warning"
        onClick={() => {
          stream.spikeFrames = SPIKE_FRAMES;
        }}
        title="Surge the speed of every visible drone for a moment."
      >
        <Zap />
        Spike
      </Button>
      <Input
        size="sm"
        value={query}
        onChange={changeQuery}
        placeholder="Search drone, airframe or corridor"
        aria-label="Search drones"
        className="w-64"
      />
      <div className="w-36">
        <NativeSelect size="sm" value={state} onChange={changeState} aria-label="Flight state">
          {STATE_FILTER_OPTIONS.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <Button size="sm" variant="outline" onClick={() => store.prependRow()}>
        <Plus />
        1 drone
      </Button>
      <Button size="sm" variant="outline" onClick={() => store.appendRows(BULK_ROWS)}>
        <Plus />
        {BULK_LABEL}
      </Button>
      <Button size="sm" variant="outline" onClick={() => store.removeLastRows(BULK_ROWS)}>
        <Minus />
        {BULK_LABEL}
      </Button>
    </div>
  );
}
