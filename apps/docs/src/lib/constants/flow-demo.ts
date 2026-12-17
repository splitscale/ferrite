import type { FlowEdgeStyle } from '@splitscale/ferrite-flow';

export const FIT_VIEW_DURATION_MS = 200;

export const MODIFIABLE_EDGE_TYPE = 'default';

export const NEW_EDGE = { data: { direction: 'forward' } } as const;

export const EDGE_STYLE_DEFAULTS = { direction: 'none', line: 'solid', path: 'curve', intent: 'none' } as const satisfies Required<FlowEdgeStyle>;

export const EDGE_MODIFIERS = [
  {
    key: 'direction',
    label: 'Direction',
    options: [
      { value: 'none', label: 'None' },
      { value: 'forward', label: 'Forward' },
      { value: 'backward', label: 'Backward' },
      { value: 'both', label: 'Both ways' },
    ],
  },
  {
    key: 'line',
    label: 'Line',
    options: [
      { value: 'solid', label: 'Solid' },
      { value: 'dashed', label: 'Dashed' },
      { value: 'dotted', label: 'Dotted' },
    ],
  },
  {
    key: 'path',
    label: 'Path',
    options: [
      { value: 'curve', label: 'Curve' },
      { value: 'straight', label: 'Straight' },
      { value: 'step', label: 'Step' },
      { value: 'smooth', label: 'Smooth step' },
    ],
  },
  {
    key: 'intent',
    label: 'Color',
    options: [
      { value: 'none', label: 'Default' },
      { value: 'primary', label: 'Primary' },
      { value: 'success', label: 'Success' },
      { value: 'warning', label: 'Warning' },
      { value: 'danger', label: 'Danger' },
    ],
  },
] as const satisfies readonly { key: keyof FlowEdgeStyle; label: string; options: readonly { value: string; label: string }[] }[];
