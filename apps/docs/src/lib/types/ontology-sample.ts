import type { Node } from '@xyflow/react';

export type Tone = 'primary' | 'success' | 'warning' | 'danger';

export type ObjectData = { label: string; tone: Tone; properties: readonly string[] };

export type ObjectNode = Node<ObjectData, 'object'>;
