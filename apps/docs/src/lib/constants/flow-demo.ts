import { INTENTS } from '@splitscale/ferrite';
import { FLOW_ANIMATIONS, FLOW_DIRECTIONS, FLOW_LINES, FLOW_PATHS, type FlowEdgeStyle } from '@splitscale/ferrite-flow';

export const FIT_VIEW_DURATION_MS = 200;

export const MODIFIABLE_EDGE_TYPE = 'default';

export const NEW_EDGE = { data: { direction: 'forward' } } as const;

export const EDGE_MODIFIERS = [
  { key: 'direction', label: 'Direction', values: FLOW_DIRECTIONS },
  { key: 'line', label: 'Line', values: FLOW_LINES },
  { key: 'path', label: 'Path', values: FLOW_PATHS },
  { key: 'intent', label: 'Color', values: INTENTS },
  { key: 'animation', label: 'Animation', values: FLOW_ANIMATIONS },
] as const satisfies readonly { key: keyof FlowEdgeStyle; label: string; values: readonly string[] }[];
