import type { Edge } from '@xyflow/react';
import { Factory, Hammer, Package, Truck } from 'lucide-react';
import type { ObjectNode, Tone } from '@/lib/types/ontology-sample';

export const TONES: readonly Tone[] = ['primary', 'success', 'warning', 'danger'];

export const TONE_TILE: Readonly<Record<Tone, string>> = {
  primary: 'bg-primary-subtle text-primary-text',
  success: 'bg-success-subtle text-success-text',
  warning: 'bg-warning-subtle text-warning-text',
  danger: 'bg-danger-subtle text-danger-text',
};

export const TONE_SWATCH: Readonly<Record<Tone, string>> = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

export const OBJECT_NODES: readonly ObjectNode[] = [
  { id: 'plant', type: 'object', position: { x: 0, y: 40 }, data: { label: 'Plant', tone: 'primary', properties: ['plant_id', 'region'] } },
  { id: 'workcenter', type: 'object', position: { x: 240, y: 0 }, data: { label: 'Work center', tone: 'success', properties: ['center_id', 'capacity'] } },
  { id: 'material', type: 'object', position: { x: 240, y: 136 }, data: { label: 'Material', tone: 'warning', properties: ['sku', 'unit'] } },
  { id: 'order', type: 'object', position: { x: 480, y: 64 }, data: { label: 'Order', tone: 'danger', properties: ['order_id', 'due_date'] } },
];

export const OBJECT_EDGES: readonly Edge[] = [
  { id: 'plant-workcenter', source: 'plant', target: 'workcenter' },
  { id: 'plant-material', source: 'plant', target: 'material' },
  { id: 'workcenter-order', source: 'workcenter', target: 'order' },
  { id: 'material-order', source: 'material', target: 'order' },
];

export const OBJECT_TYPES = [
  { label: 'Plant', icon: Factory, count: 12 },
  { label: 'Work center', icon: Hammer, count: 48 },
  { label: 'Material', icon: Package, count: 1204 },
  { label: 'Order', icon: Truck, count: 389 },
] as const;
